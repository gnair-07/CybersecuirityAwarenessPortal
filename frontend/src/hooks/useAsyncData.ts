import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../api/client';

interface AsyncDataState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

/**
 * Small data-loading hook for the API calls used by pages. It cancels state
 * updates after unmount and exposes a reload function for retry buttons.
 */
export function useAsyncData<T>(
  loader: (signal: AbortSignal) => Promise<T>,
  dependencies: unknown[] = [],
) {
  const [state, setState] = useState<AsyncDataState<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const [version, setVersion] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setState((previous) => ({
      data: previous.data,
      loading: true,
      error: null,
    }));

    loaderRef
      .current(controller.signal)
      .then((data) => {
        if (!active) return;
        setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof DOMException && error.name === 'AbortError')) {
          return;
        }
        setState({ data: null, loading: false, error: getErrorMessage(error) });
      });

    return () => {
      active = false;
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencies, version]);

  const reload = useCallback(() => {
    setVersion((current) => current + 1);
  }, []);

  return { ...state, reload };
}

import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from './Button';

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/[0.04] px-6 py-14 text-center"
      role="alert"
    >
      <span className="flex size-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-300 ring-1 ring-rose-400/25">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-base font-semibold text-white">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{message}</p>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          className="mt-5"
          onClick={onRetry}
          leftIcon={<RefreshCw className="size-3.5" />}
        >
          Try again
        </Button>
      )}
    </div>
  );
}

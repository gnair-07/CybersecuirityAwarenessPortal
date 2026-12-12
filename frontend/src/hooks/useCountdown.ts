import { useEffect, useState } from 'react';

/**
 * Counts down to a server-provided expiry. The server timestamp is used to
 * correct for a skewed client clock, so a wrong system clock cannot grant
 * extra quiz time (the server still enforces the limit on submission).
 */
export function useCountdown(
  expiresAt: string | null,
  serverTime: string | null,
): { remainingSeconds: number; expired: boolean } {
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [deadline, setDeadline] = useState<number | null>(null);

  useEffect(() => {
    if (!expiresAt) {
      setRemainingSeconds(0);
      setDeadline(null);
      return;
    }

    const expiresMs = new Date(expiresAt).getTime();
    const serverMs = serverTime ? new Date(serverTime).getTime() : Date.now();
    const localDeadline = Date.now() + Math.max(0, expiresMs - serverMs);

    const tick = () => {
      const seconds = Math.max(
        0,
        Math.ceil((localDeadline - Date.now()) / 1000),
      );
      setRemainingSeconds(seconds);
    };

    setDeadline(localDeadline);
    tick();
    const interval = window.setInterval(tick, 250);

    return () => {
      window.clearInterval(interval);
    };
  }, [expiresAt, serverTime]);

  return {
    remainingSeconds,
    expired: deadline !== null && remainingSeconds <= 0,
  };
}

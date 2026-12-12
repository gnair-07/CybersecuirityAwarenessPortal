import { cn } from '../lib/format';
import { getAccent } from '../lib/theme';

export function ProgressBar({
  value,
  accent,
  className,
  height = 'h-2',
}: {
  value: number | null | undefined;
  accent?: string;
  className?: string;
  height?: string;
}) {
  const safe = Math.min(100, Math.max(0, value ?? 0));
  const theme = getAccent(accent);

  return (
    <div
      className={cn('overflow-hidden rounded-full bg-white/8', height, className)}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(safe)}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-700', theme.bar)}
        style={{ width: `${safe}%` }}
      />
    </div>
  );
}

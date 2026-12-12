import { Clock3 } from 'lucide-react';
import { cn, formatClock } from '../lib/format';

export function CountdownTimer({
  remainingSeconds,
  totalSeconds,
  className,
}: {
  remainingSeconds: number;
  totalSeconds: number;
  className?: string;
}) {
  const ratio = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
  const urgent = remainingSeconds <= 60;
  const warning = !urgent && ratio <= 0.35;

  const tone = urgent
    ? 'border-rose-400/40 bg-rose-500/10 text-rose-200'
    : warning
      ? 'border-amber-400/35 bg-amber-500/10 text-amber-200'
      : 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200';

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2.5 rounded-xl border px-3.5 py-2',
        tone,
        urgent && 'animate-pulse-soft',
        className,
      )}
      aria-label={`Time remaining: ${formatClock(remainingSeconds)}`}
    >
      <Clock3 className="size-4" aria-hidden="true" />
      <div className="leading-none">
        <span className="block font-mono text-base font-semibold tabular-nums">
          {formatClock(remainingSeconds)}
        </span>
        <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.16em] opacity-70">
          Time left
        </span>
      </div>
    </div>
  );
}

import { cn } from '../lib/format';

export function ScoreRing({
  value,
  passed,
  size = 172,
  label = 'Score',
  className,
}: {
  value: number;
  passed: boolean;
  size?: number;
  label?: string;
  className?: string;
}) {
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const safeValue = Math.min(100, Math.max(0, value));
  const offset = circumference - (safeValue / 100) * circumference;
  const color = passed ? '#34d399' : '#fb7185';

  return (
    <div
      className={cn('relative inline-flex shrink-0', className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`${label}: ${safeValue} percent, ${passed ? 'passed' : 'not passed'}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 900ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold tracking-tight text-white">
          {safeValue}
          <span className="text-lg text-slate-400">%</span>
        </span>
        <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          {label}
        </span>
      </div>
    </div>
  );
}

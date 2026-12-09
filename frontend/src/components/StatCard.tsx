import type { LucideIcon } from 'lucide-react';
import { Card } from './Card';
import { getAccent } from '../lib/theme';
import { cn } from '../lib/format';

export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  accent = 'cyan',
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  hint?: string;
  accent?: string;
  className?: string;
}) {
  const theme = getAccent(accent);

  return (
    <Card className={cn('p-5', className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl ring-1',
            theme.iconBg,
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  );
}

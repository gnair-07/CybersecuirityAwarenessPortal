import type { ReactNode } from 'react';
import { cn } from '../lib/format';

type BadgeVariant =
  | 'cyan'
  | 'emerald'
  | 'rose'
  | 'amber'
  | 'violet'
  | 'sky'
  | 'slate';

const variants: Record<BadgeVariant, string> = {
  cyan: 'border-cyan-400/25 bg-cyan-500/10 text-cyan-200',
  emerald: 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200',
  rose: 'border-rose-400/25 bg-rose-500/10 text-rose-200',
  amber: 'border-amber-400/25 bg-amber-500/10 text-amber-200',
  violet: 'border-violet-400/25 bg-violet-500/10 text-violet-200',
  sky: 'border-sky-400/25 bg-sky-500/10 text-sky-200',
  slate: 'border-white/10 bg-white/5 text-slate-300',
};

export function Badge({
  children,
  variant = 'slate',
  className,
  dot = false,
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide',
        variants[variant],
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export type { BadgeVariant };

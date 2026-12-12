import { Loader2 } from 'lucide-react';
import { cn } from '../lib/format';

export function Spinner({
  className,
  label = 'Loading',
}: {
  className?: string;
  label?: string;
}) {
  return (
    <div
      className={cn('flex items-center justify-center gap-3 text-sm text-slate-400', className)}
      role="status"
      aria-live="polite"
    >
      <Loader2 className="size-5 animate-spin text-cyan-300" />
      <span>{label}</span>
    </div>
  );
}

export function FullPageLoader({ label = 'Loading assessment data' }: { label?: string }) {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Spinner label={label} />
    </div>
  );
}

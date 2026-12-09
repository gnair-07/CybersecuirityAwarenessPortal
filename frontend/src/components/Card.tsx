import type { HTMLAttributes } from 'react';
import { cn } from '../lib/format';

export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'glass-panel rounded-2xl shadow-xl shadow-black/20',
        className,
      )}
      {...rest}
    />
  );
}

import {
  Bug,
  Globe,
  KeyRound,
  Lock,
  MailWarning,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../lib/format';

const icons: Record<string, LucideIcon> = {
  MailWarning,
  KeyRound,
  Bug,
  Lock,
  Globe,
  ShieldCheck,
  Users,
};

export function ModuleIcon({
  name,
  className,
}: {
  name?: string | null;
  className?: string;
}) {
  const Icon = (name && icons[name]) || ShieldCheck;
  return <Icon className={cn('size-5', className)} aria-hidden="true" />;
}

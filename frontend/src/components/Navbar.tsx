import { NavLink } from 'react-router-dom';
import { BarChart3, ShieldCheck, UserRound } from 'lucide-react';
import { APP_NAME, TEMP_USER_ID } from '../config';
import { cn, initials } from '../lib/format';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-lg px-3.5 py-2 text-sm font-medium transition',
    isActive
      ? 'bg-white/10 text-white shadow-sm'
      : 'text-slate-400 hover:bg-white/5 hover:text-slate-100',
  );

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/8 bg-[#060b16]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="group flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-white">
              {APP_NAME}
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.18em] text-slate-500 sm:block">
              Assessment portal
            </span>
          </span>
        </NavLink>

        <nav className="flex items-center gap-1" aria-label="Primary">
          <NavLink to="/" end className={navLinkClass}>
            Modules
          </NavLink>
          <NavLink to="/progress" className={navLinkClass}>
            <span className="flex items-center gap-1.5">
              <BarChart3 className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Progress</span>
            </span>
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.03] py-1 pl-1 pr-3">
          <span className="flex size-7 items-center justify-center rounded-full bg-violet-500/15 text-[10px] font-bold text-violet-200 ring-1 ring-violet-400/25">
            {initials(TEMP_USER_ID) || <UserRound className="size-3.5" />}
          </span>
          <span className="hidden max-w-32 truncate text-xs font-medium text-slate-300 sm:block">
            {TEMP_USER_ID}
          </span>
        </div>
      </div>
    </header>
  );
}

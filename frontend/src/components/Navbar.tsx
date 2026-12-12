import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  ShieldAlert,
  Trophy,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function navLinkClass(isActive: boolean): string {
  const base =
    'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors';
  return isActive
    ? `${base} bg-white/15 text-white`
    : `${base} text-slate-200 hover:bg-white/10 hover:text-white`;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const closeMobile = () => setMobileOpen(false);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/modules', label: 'Learning Modules', icon: BookOpen },
    { to: '/simulator', label: 'Threat Simulator', icon: ShieldAlert },
    { to: '/quizzes', label: 'Quizzes', icon: GraduationCap },
    { to: '/gamification', label: 'Gamification', icon: Trophy },
  ];

  const isAdmin = user?.role === 'admin';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-brand-navy text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="flex items-center gap-3" onClick={closeMobile}>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <Shield className="h-5 w-5 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight text-white">Cybersecurity Awareness</p>
            <p className="truncate text-[11px] font-medium text-slate-300">Learning Portal</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => navLinkClass(isActive)}>
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => navLinkClass(isActive)}>
              <Shield className="h-4 w-4" />
              <span>Admin Console</span>
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user && (
            <>
              <div className="hidden xl:flex items-center gap-2 rounded-xl bg-white/5 px-3 py-2 ring-1 ring-white/10">
                <div className="text-right">
                  <p className="text-xs font-semibold text-white leading-tight">{user.name}</p>
                  <p className="text-[11px] text-slate-300 leading-tight">{user.email}</p>
                </div>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ${
                  user.role === 'admin'
                    ? 'bg-amber-300/15 text-amber-200 ring-amber-200/30'
                    : 'bg-sky-300/15 text-sky-100 ring-sky-200/30'
                }`}
              >
                {user.role}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                Score {user.cyberHygieneScore}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-white hover:bg-white/10 lg:hidden"
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-brand-navy px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={closeMobile}
                  className={({ isActive }) => navLinkClass(isActive)}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
            {isAdmin && (
              <NavLink to="/admin" onClick={closeMobile} className={({ isActive }) => navLinkClass(isActive)}>
                <Shield className="h-4 w-4" />
                <span>Admin Console</span>
              </NavLink>
            )}
          </nav>

          {user && (
            <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-white">{user.name}</span>
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ${
                    user.role === 'admin'
                      ? 'bg-amber-300/15 text-amber-200 ring-amber-200/30'
                      : 'bg-sky-300/15 text-sky-100 ring-sky-200/30'
                  }`}
                >
                  {user.role}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-200 ring-1 ring-emerald-300/30">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Score {user.cyberHygieneScore}
                </span>
              </div>
              <p className="text-xs text-slate-300">{user.email}</p>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

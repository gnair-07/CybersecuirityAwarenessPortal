import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function Layout() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="grid-overlay pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />
      <Navbar />
      <main className="mx-auto w-full max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        <Outlet />
      </main>
      <footer className="border-t border-white/8 bg-slate-950/30">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>
            <span className="font-semibold text-slate-300">CyberAware</span> · Cybersecurity
            Awareness Learning Portal
          </p>
          <p>
            Assessment Engine &amp; Backend APIs · Gokul K Rajesh · 4AL25CS040
          </p>
        </div>
      </footer>
    </div>
  );
}

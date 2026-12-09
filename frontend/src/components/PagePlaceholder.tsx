import { ReactNode } from 'react';
import { GitBranch, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PagePlaceholderProps {
  title: string;
  description: string;
  branch: string;
  icon: ReactNode;
  accentClassName?: string;
}

export default function PagePlaceholder({
  title,
  description,
  branch,
  icon,
  accentClassName = 'bg-brand-navy/10 text-brand-navy',
}: PagePlaceholderProps) {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className={`flex h-12 w-12 flex-none items-center justify-center rounded-2xl ${accentClassName}`}>
            {icon}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Module workspace</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">{description}</p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm">
          <GitBranch className="h-3.5 w-3.5 text-brand-navy" />
          <span className="font-mono">{branch}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card-surface p-5 lg:col-span-2">
          <h2 className="text-sm font-semibold text-slate-900">Ready for implementation</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            This page is an isolated placeholder owned by the <span className="font-medium text-slate-800">{branch}</span>{' '}
            branch. Build the full feature here without changing shared routing or auth contracts.
          </p>
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Suggested next steps</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
              <li>Use the typed API client in <span className="font-mono text-xs">src/services/api.ts</span>.</li>
              <li>Keep data shapes aligned with <span className="font-mono text-xs">src/types/index.ts</span>.</li>
              <li>Render real data and states (loading, empty, error) inside this module.</li>
            </ul>
          </div>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center gap-2">
            <UserCircle2 className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900">Current user context</h2>
          </div>
          {user ? (
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Name</dt>
                <dd className="mt-0.5 font-medium text-slate-800">{user.name}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Email</dt>
                <dd className="mt-0.5 text-slate-700 break-all">{user.email}</dd>
              </div>
              <div className="flex gap-4">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Role</dt>
                  <dd className="mt-0.5 capitalize text-slate-700">{user.role}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">Hygiene score</dt>
                  <dd className="mt-0.5 text-slate-700">{user.cyberHygieneScore}</dd>
                </div>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">User ID</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-600 break-all">{user.id}</dd>
              </div>
            </dl>
          ) : (
            <p className="mt-4 text-sm text-slate-600">No authenticated user found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

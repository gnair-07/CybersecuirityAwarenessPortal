import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Card } from '../components/Card';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center">
      <Card className="max-w-md p-8 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-400/25">
          <Compass className="size-7" aria-hidden="true" />
        </span>
        <p className="mt-5 text-5xl font-bold tracking-tight text-white">404</p>
        <h1 className="mt-2 text-lg font-semibold text-slate-200">Page not found</h1>
        <p className="mt-2 text-sm text-slate-400">
          The page you are looking for does not exist. Return to the learning
          modules to continue.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-400 px-4 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to modules
        </Link>
      </Card>
    </div>
  );
}

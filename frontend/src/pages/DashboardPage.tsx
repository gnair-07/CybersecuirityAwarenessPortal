import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  History,
  LineChart,
  ShieldCheck,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { getModules } from '../api/modules';
import { getUserProgress } from '../api/progress';
import { TEMP_USER_ID } from '../config';
import { useAsyncData } from '../hooks/useAsyncData';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { FullPageLoader } from '../components/Spinner';
import { ModuleCard } from '../components/ModuleCard';
import { PageHeader } from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import { StatCard } from '../components/StatCard';
import { AttemptHistoryTable } from '../components/AttemptHistoryTable';
import { percentageLabel } from '../lib/format';

export function DashboardPage() {
  const { data, loading, error, reload } = useAsyncData(
    (signal) =>
      Promise.all([
        getModules(signal),
        getUserProgress(TEMP_USER_ID, signal),
      ]).then(([modules, progress]) => ({ modules, progress })),
    [],
  );

  if (loading && !data) {
    return <FullPageLoader label="Loading learning modules" />;
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Could not load the learning portal"
        message={error ?? 'No data was returned by the assessment API.'}
        onRetry={reload}
      />
    );
  }

  const { modules, progress } = data;
  const { summary } = progress;
  const recentAttempts = progress.modules
    .flatMap((module) => module.history)
    .sort(
      (a, b) =>
        new Date(b.submittedAt ?? 0).getTime() -
        new Date(a.submittedAt ?? 0).getTime(),
    )
    .slice(0, 4);

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-cyan-950/30 p-6 shadow-2xl shadow-black/30 sm:p-10">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-cyan-500/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-violet-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <Badge variant="cyan" dot>
              Assessment engine · live
            </Badge>
            <h1 className="mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
              Think like a defender.{' '}
              <span className="text-gradient">Learn from every attempt.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
              Practical cybersecurity assessments across phishing, passwords,
              malware, ransomware, safe browsing, 2FA and social engineering.
              Questions are randomised, timed and graded on the server.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#modules"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-cyan-400 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300"
              >
                Browse modules
                <ArrowRight className="size-4" aria-hidden="true" />
              </a>
              <Link
                to="/progress"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 text-sm font-semibold text-slate-100 transition hover:border-white/25 hover:bg-white/10"
              >
                <BarChart3 className="size-4" aria-hidden="true" />
                View my progress
              </Link>
            </div>
          </div>

          <Card className="relative overflow-hidden p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Your readiness
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {summary.completedModules} of {summary.totalModules} modules complete
                </p>
              </div>
              <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-400/25">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-5 flex items-end justify-between gap-3">
              <span className="text-5xl font-bold tracking-tight text-white">
                {summary.completionPercentage}
                <span className="text-2xl text-slate-400">%</span>
              </span>
              <Badge variant={summary.completedModules > 0 ? 'emerald' : 'slate'}>
                {summary.completedModules === 0 ? 'Not started' : 'In progress'}
              </Badge>
            </div>
            <ProgressBar
              value={summary.completionPercentage}
              accent="emerald"
              className="mt-3"
            />

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Average score
                </p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {percentageLabel(summary.averageScorePercentage)}
                </p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <p className="text-[10px] uppercase tracking-wider text-slate-500">
                  Attempts
                </p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {summary.totalAttempts}
                </p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <section aria-label="Your statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={BookOpen}
          label="Modules available"
          value={modules.length}
          hint="Seven core security topics"
          accent="cyan"
        />
        <StatCard
          icon={Trophy}
          label="Modules completed"
          value={`${summary.completedModules}/${summary.totalModules}`}
          hint={`${summary.passedAttempts} passing attempts`}
          accent="emerald"
        />
        <StatCard
          icon={Target}
          label="Average score"
          value={percentageLabel(summary.averageScorePercentage)}
          hint="Across graded attempts"
          accent="violet"
        />
        <StatCard
          icon={History}
          label="Attempts recorded"
          value={summary.totalAttempts}
          hint={
            summary.inProgressAttempts > 0
              ? `${summary.inProgressAttempts} in progress`
              : 'History saved server-side'
          }
          accent="amber"
        />
      </section>

      <section id="modules" className="scroll-mt-24">
        <PageHeader
          eyebrow="Learning modules"
          title="Choose your next assessment"
          description="Each module starts with the essentials and ends with a timed quiz. Your score, attempt history and completion status are stored by the assessment API."
          actions={<Badge variant="slate">{modules.length} modules</Badge>}
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {modules.map((module, index) => (
            <ModuleCard
              key={module.id}
              module={module}
              progress={progress.modules.find(
                (item) => item.moduleId === module.id,
              )}
              index={index}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">Recent attempts</h2>
              <p className="mt-1 text-sm text-slate-400">
                Your latest graded quiz sessions.
              </p>
            </div>
            <Link
              to="/progress"
              className="text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
            >
              View all
            </Link>
          </div>

          <div className="mt-4">
            {recentAttempts.length > 0 ? (
              <AttemptHistoryTable attempts={recentAttempts} />
            ) : (
              <EmptyState
                icon={History}
                title="No attempts yet"
                message="Start a module above. Your first score will appear here as soon as you submit."
              />
            )}
          </div>
        </Card>

        <Card className="relative overflow-hidden p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-300 ring-1 ring-cyan-400/25">
              <Timer className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">How assessment works</h2>
              <p className="text-xs text-slate-400">Three steps, no guesswork.</p>
            </div>
          </div>

          <ol className="mt-5 space-y-4">
            {[
              ['Learn', 'Review the objectives and key takeaways for the topic.'],
              ['Assess', 'Answer a random set of questions before the timer ends.'],
              ['Improve', 'Review correct answers and explanations, then retry.'],
            ].map(([title, text], index) => (
              <li key={title} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-cyan-400/25 bg-cyan-500/10 text-xs font-bold text-cyan-200">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-200">{title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-5 flex items-center gap-2 rounded-xl border border-white/8 bg-white/[0.03] p-3 text-xs text-slate-400">
            <LineChart className="size-4 shrink-0 text-emerald-300" aria-hidden="true" />
            Scoring and answer validation always happen on the server.
          </div>
        </Card>
      </section>
    </div>
  );
}

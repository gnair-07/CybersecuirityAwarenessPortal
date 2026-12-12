import { Link } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  History,
  RefreshCw,
  Target,
  Trophy,
} from 'lucide-react';
import { getModules } from '../api/modules';
import { getUserProgress } from '../api/progress';
import { TEMP_USER_ID } from '../config';
import { useAsyncData } from '../hooks/useAsyncData';
import { Badge } from '../components/Badge';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { ModuleCard } from '../components/ModuleCard';
import { PageHeader } from '../components/PageHeader';
import { ProgressBar } from '../components/ProgressBar';
import { FullPageLoader } from '../components/Spinner';
import { StatCard } from '../components/StatCard';
import { AttemptHistoryTable } from '../components/AttemptHistoryTable';
import { percentageLabel } from '../lib/format';

export function ProgressPage() {
  const { data, loading, error, reload } = useAsyncData(
    (signal) =>
      Promise.all([
        getModules(signal),
        getUserProgress(TEMP_USER_ID, signal),
      ]).then(([modules, progress]) => ({ modules, progress })),
    [],
  );

  if (loading && !data) {
    return <FullPageLoader label="Loading your progress" />;
  }

  if (error || !data) {
    return (
      <ErrorState
        title="Progress could not be loaded"
        message={error ?? 'No progress data was returned by the assessment API.'}
        onRetry={reload}
      />
    );
  }

  const { modules, progress } = data;
  const { summary } = progress;
  const attempts = progress.modules
    .flatMap((module) => module.history)
    .sort(
      (a, b) =>
        new Date(b.submittedAt ?? 0).getTime() -
        new Date(a.submittedAt ?? 0).getTime(),
    );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Learner · ${progress.userId}`}
        title="Your progress"
        description="Completion, best scores and the full attempt history stored by the assessment API. Authentication is handled by a separate module, so this standalone build uses a temporary learner ID."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={reload}
            loading={loading}
            leftIcon={<RefreshCw className="size-3.5" />}
          >
            Refresh
          </Button>
        }
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={History}
          label="Total attempts"
          value={summary.totalAttempts}
          hint={`${summary.inProgressAttempts} in progress`}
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
          icon={BarChart3}
          label="Best score"
          value={percentageLabel(summary.bestScorePercentage)}
          hint="Highest single attempt"
          accent="amber"
        />
      </section>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Overall completion</h2>
            <p className="mt-1 text-sm text-slate-400">
              You have completed {summary.completedModules} of {summary.totalModules}{' '}
              modules.
            </p>
          </div>
          <span className="text-3xl font-bold tracking-tight text-white">
            {summary.completionPercentage}
            <span className="text-lg text-slate-400">%</span>
          </span>
        </div>
        <ProgressBar
          value={summary.completionPercentage}
          accent="emerald"
          height="h-2.5"
          className="mt-4"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {progress.modules.map((module) => (
            <Badge
              key={module.moduleId}
              variant={module.completed ? 'emerald' : module.activeAttempt ? 'sky' : 'slate'}
              dot
            >
              {module.moduleTitle}
            </Badge>
          ))}
        </div>
      </Card>

      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">Module breakdown</h2>
            <p className="mt-1 text-sm text-slate-400">
              Best score and latest attempt for every module.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
          >
            <BookOpen className="size-3.5" aria-hidden="true" />
            Browse modules
          </Link>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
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

      <section>
        <h2 className="text-lg font-semibold text-white">Attempt history</h2>
        <p className="mt-1 text-sm text-slate-400">
          Every graded attempt, newest first. Open a result to review answers and
          explanations.
        </p>

        <Card className="mt-4 p-4 sm:p-5">
          {attempts.length > 0 ? (
            <AttemptHistoryTable attempts={attempts} />
          ) : (
            <EmptyState
              icon={History}
              title="No assessment attempts yet"
              message="Start with any module to create your first attempt. Results, scores and timestamps are stored server-side."
              action={
                <Link
                  to="/"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-cyan-400 px-4 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
                >
                  Choose a module
                </Link>
              }
            />
          )}
        </Card>
      </section>
    </div>
  );
}

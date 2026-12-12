import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  History,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  Target,
  Trophy,
} from 'lucide-react';
import { getModule } from '../api/modules';
import { getUserProgress } from '../api/progress';
import { TEMP_USER_ID } from '../config';
import { useAsyncData } from '../hooks/useAsyncData';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { ModuleIcon } from '../components/ModuleIcon';
import { ProgressBar } from '../components/ProgressBar';
import { FullPageLoader } from '../components/Spinner';
import { AttemptHistoryTable } from '../components/AttemptHistoryTable';
import { getAccent } from '../lib/theme';
import { cn, percentageLabel, secondsToMinutesLabel } from '../lib/format';

export function ModuleDetailPage() {
  const { moduleId } = useParams<{ moduleId: string }>();

  const { data, loading, error, reload } = useAsyncData(
    async (signal) => {
      if (!moduleId) throw new Error('No module was specified.');
      const [module, progress] = await Promise.all([
        getModule(moduleId, signal),
        getUserProgress(TEMP_USER_ID, signal),
      ]);
      return { module, progress };
    },
    [moduleId],
  );

  if (loading && !data) {
    return <FullPageLoader label="Loading module" />;
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to modules
        </Link>
        <ErrorState
          title="Module could not be loaded"
          message={error ?? 'The module was not found.'}
          onRetry={reload}
        />
      </div>
    );
  }

  const { module } = data;
  const progress = data.progress.modules.find(
    (item) => item.moduleId === module.id,
  );
  const theme = getAccent(module.accent);
  const quiz = module.quiz;
  const ctaLabel = progress?.activeAttempt
    ? 'Resume quiz'
    : progress?.completed
      ? 'Retake quiz'
      : 'Start quiz';

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to modules
      </Link>

      <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div
          className={cn(
            'pointer-events-none absolute -right-20 -top-24 size-72 rounded-full blur-3xl',
            theme.softBg,
          )}
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start">
          <span
            className={cn(
              'flex size-16 shrink-0 items-center justify-center rounded-2xl ring-1',
              theme.iconBg,
            )}
          >
            <ModuleIcon name={module.icon} className="size-8" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="slate">{module.category}</Badge>
              <Badge variant="slate">{module.difficulty}</Badge>
              {progress?.completed && (
                <Badge variant="emerald" dot>
                  Completed
                </Badge>
              )}
              {progress?.activeAttempt && (
                <Badge variant="sky" dot>
                  Attempt in progress
                </Badge>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {module.title}
            </h1>
            <p className={cn('mt-2 text-sm font-medium', theme.text)}>{module.tagline}</p>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-400">
              {module.description}
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-white">What you will learn</h2>
            <ul className="mt-4 space-y-3">
              {module.learningObjectives.map((objective) => (
                <li key={objective} className="flex gap-3 text-sm text-slate-300">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span className="leading-relaxed">{objective}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-white">Key takeaways</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {module.keyPoints.map((point) => (
                <div
                  key={point}
                  className="flex gap-3 rounded-xl border border-white/8 bg-white/[0.025] p-3.5"
                >
                  <ShieldCheck
                    className="mt-0.5 size-4 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <p className="text-sm leading-relaxed text-slate-300">{point}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-white">Attempt history</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Graded attempts for this module.
                </p>
              </div>
              <Link
                to="/progress"
                className="text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
              >
                Full progress
              </Link>
            </div>
            <div className="mt-4">
              {progress && progress.history.length > 0 ? (
                <AttemptHistoryTable attempts={progress.history} showModule={false} />
              ) : (
                <EmptyState
                  icon={History}
                  title="No attempts for this module"
                  message="Complete the quiz to start building an attempt history and track your best score."
                />
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-5 lg:sticky lg:top-24">
          <Card className="overflow-hidden p-0">
            <div className="border-b border-white/8 bg-white/[0.025] p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">Assessment</h2>
                <Badge variant={progress?.completed ? 'emerald' : 'cyan'}>
                  {progress?.completed ? 'Passed' : 'Quiz'}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-slate-400">{quiz?.title ?? 'Quiz coming soon'}</p>
            </div>

            <div className="space-y-3 p-5">
              <div className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.025] px-3.5 py-3">
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <ListChecks className="size-4 text-cyan-300" aria-hidden="true" />
                  Questions
                </span>
                <span className="text-sm font-semibold text-white">
                  {quiz ? `${quiz.questionCount} of ${quiz.poolSize}` : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.025] px-3.5 py-3">
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock3 className="size-4 text-cyan-300" aria-hidden="true" />
                  Time limit
                </span>
                <span className="text-sm font-semibold text-white">
                  {quiz ? secondsToMinutesLabel(quiz.timeLimitSeconds) : '—'}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-white/8 bg-white/[0.025] px-3.5 py-3">
                <span className="flex items-center gap-2 text-xs text-slate-400">
                  <Target className="size-4 text-cyan-300" aria-hidden="true" />
                  Pass mark
                </span>
                <span className="text-sm font-semibold text-white">
                  {quiz ? `${quiz.passingScorePercentage}%` : '—'}
                </span>
              </div>

              <div className="rounded-xl border border-white/8 bg-white/[0.025] px-3.5 py-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Best score</span>
                  <span className="font-semibold text-slate-200">
                    {percentageLabel(progress?.bestScorePercentage)}
                  </span>
                </div>
                <ProgressBar
                  value={progress?.bestScorePercentage}
                  accent={module.accent}
                  height="h-1.5"
                  className="mt-2.5"
                />
              </div>

              {progress?.completed && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/[0.06] px-3.5 py-3 text-xs text-emerald-200">
                  <Trophy className="size-4 shrink-0" aria-hidden="true" />
                  Completed in {progress.attemptsCount} attempt
                  {progress.attemptsCount === 1 ? '' : 's'}.
                </div>
              )}

              {quiz ? (
                <Link
                  to={`/quiz/${quiz.id}`}
                  className="mt-1 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-cyan-400 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-300"
                >
                  {progress?.activeAttempt ? (
                    <RotateCcw className="size-4" aria-hidden="true" />
                  ) : (
                    <ArrowRight className="size-4" aria-hidden="true" />
                  )}
                  {ctaLabel}
                </Link>
              ) : (
                <p className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center text-xs text-slate-400">
                  No quiz has been published for this module yet.
                </p>
              )}

              <p className="text-center text-[11px] leading-relaxed text-slate-500">
                Questions are randomly selected. Correct answers stay hidden until
                submission.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

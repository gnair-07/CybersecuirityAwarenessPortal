import { Link } from 'react-router-dom';
import { ArrowRight, Clock3, ListChecks, RotateCcw, Trophy } from 'lucide-react';
import { Badge } from './Badge';
import { Card } from './Card';
import { ModuleIcon } from './ModuleIcon';
import { ProgressBar } from './ProgressBar';
import type { LearningModule, ModuleProgress } from '../types/quiz';
import { getAccent } from '../lib/theme';
import { cn, percentageLabel, secondsToMinutesLabel } from '../lib/format';

function getCtaLabel(progress: ModuleProgress | undefined): string {
  if (progress?.activeAttempt) return 'Resume quiz';
  if (progress?.completed) return 'Retake quiz';
  return 'Start quiz';
}

export function ModuleCard({
  module,
  progress,
  index = 0,
}: {
  module: LearningModule;
  progress?: ModuleProgress;
  index?: number;
}) {
  const theme = getAccent(module.accent);
  const quiz = module.quiz;
  const ctaLabel = getCtaLabel(progress);
  const isInProgress = Boolean(progress?.activeAttempt);

  return (
    <Card
      className="group relative flex animate-fade-up flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl"
      style={{ animationDelay: `${index * 55}ms` }}
    >
      <div
        className={cn(
          'pointer-events-none absolute -right-16 -top-16 size-40 rounded-full blur-3xl transition-opacity duration-300 group-hover:opacity-100',
          theme.softBg,
          'opacity-60',
        )}
        aria-hidden="true"
      />

      <div className="relative flex items-start justify-between gap-3">
        <span
          className={cn(
            'flex size-12 items-center justify-center rounded-xl ring-1',
            theme.iconBg,
          )}
        >
          <ModuleIcon name={module.icon} className="size-6" />
        </span>
        <div className="flex flex-wrap justify-end gap-1.5">
          <Badge variant="slate">{module.difficulty}</Badge>
          {isInProgress ? (
            <Badge variant="sky" dot>
              In progress
            </Badge>
          ) : progress?.completed ? (
            <Badge variant="emerald" dot>
              Completed
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="relative mt-4 flex-1">
        <p className={cn('text-[11px] font-semibold uppercase tracking-[0.16em]', theme.text)}>
          {module.category}
        </p>
        <Link to={`/modules/${module.id}`} className="mt-1.5 block">
          <h3 className="text-lg font-semibold leading-snug text-white transition group-hover:text-cyan-100">
            {module.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-400">
          {module.tagline}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Clock3 className="size-3.5" aria-hidden="true" />
            {quiz ? `${secondsToMinutesLabel(quiz.timeLimitSeconds)} limit` : 'Self paced'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ListChecks className="size-3.5" aria-hidden="true" />
            {quiz ? `${quiz.questionCount} questions` : 'No quiz'}
          </span>
          {progress?.completed && (
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <Trophy className="size-3.5" aria-hidden="true" />
              Best {percentageLabel(progress.bestScorePercentage)}
            </span>
          )}
        </div>
      </div>

      <div className="relative mt-5">
        <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-400">
          <span>Module progress</span>
          <span className="font-semibold text-slate-300">
            {progress?.completed
              ? 'Completed'
              : percentageLabel(progress?.bestScorePercentage)}
          </span>
        </div>
        <ProgressBar
          value={progress?.bestScorePercentage}
          accent={module.accent}
          height="h-1.5"
        />
      </div>

      <div className="relative mt-5 flex items-center gap-2">
        {quiz ? (
          <Link
            to={`/quiz/${quiz.id}`}
            className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            {isInProgress && <RotateCcw className="size-3.5" aria-hidden="true" />}
            {ctaLabel}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <span className="flex-1 text-xs text-slate-500">Quiz coming soon</span>
        )}
        <Link
          to={`/modules/${module.id}`}
          className="inline-flex h-10 items-center justify-center rounded-lg border border-white/10 px-3 text-xs font-semibold text-slate-300 transition hover:border-white/25 hover:bg-white/5 hover:text-white"
        >
          Details
        </Link>
      </div>
    </Card>
  );
}

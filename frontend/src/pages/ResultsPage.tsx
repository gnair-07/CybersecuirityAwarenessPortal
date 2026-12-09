import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  ListChecks,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from 'lucide-react';
import { getAttemptResult } from '../api/progress';
import { getErrorMessage } from '../api/client';
import { TEMP_USER_ID } from '../config';
import { Badge } from '../components/Badge';
import { Card } from '../components/Card';
import { ErrorState } from '../components/ErrorState';
import { PageHeader } from '../components/PageHeader';
import { QuestionReview } from '../components/QuestionReview';
import { ScoreRing } from '../components/ScoreRing';
import { FullPageLoader } from '../components/Spinner';
import type { QuizResult } from '../types/quiz';
import { cn, formatDateTime, formatDuration } from '../lib/format';

type ReviewFilter = 'all' | 'incorrect' | 'unanswered';

interface ResultLocationState {
  result?: QuizResult;
  autoSubmitted?: boolean;
}

export function ResultsPage() {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();
  const locationState = location.state as ResultLocationState | null;
  const stateResult =
    locationState?.result && locationState.result.attempt.id === attemptId
      ? locationState.result
      : null;

  const [result, setResult] = useState<QuizResult | null>(stateResult);
  const [loading, setLoading] = useState(!stateResult);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ReviewFilter>('all');

  useEffect(() => {
    if (stateResult) {
      setResult(stateResult);
      setLoading(false);
      setError(null);
      return;
    }

    if (!attemptId) {
      setError('No attempt was specified.');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);

    getAttemptResult(TEMP_USER_ID, attemptId, controller.signal)
      .then((data) => {
        setResult(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setError(getErrorMessage(err));
        setLoading(false);
      });

    return () => controller.abort();
  }, [attemptId, stateResult]);

  if (loading && !result) {
    return <FullPageLoader label="Loading attempt result" />;
  }

  if (error || !result) {
    return (
      <div className="space-y-6">
        <Link
          to="/progress"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to progress
        </Link>
        <ErrorState
          title="Result could not be loaded"
          message={error ?? 'The attempt result was not found.'}
        />
      </div>
    );
  }

  const { attempt, summary, questions } = result;
  const autoSubmitted = Boolean(locationState?.autoSubmitted) || attempt.timedOut;
  const incorrectCount = summary.incorrectCount;
  const unansweredCount = summary.unansweredCount;

  const filteredQuestions = questions.filter((question) => {
    if (filter === 'incorrect') {
      return question.selectedOptionId && !question.isCorrect;
    }
    if (filter === 'unanswered') return !question.selectedOptionId;
    return true;
  });

  const filterOptions: Array<{ key: ReviewFilter; label: string; count: number }> = [
    { key: 'all', label: 'All questions', count: questions.length },
    { key: 'incorrect', label: 'Incorrect', count: incorrectCount },
    { key: 'unanswered', label: 'Unanswered', count: unansweredCount },
  ];

  return (
    <div className="space-y-7">
      <Link
        to="/progress"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 transition hover:text-white"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to progress
      </Link>

      <PageHeader
        eyebrow={result.quiz.moduleTitle}
        title={attempt.passed ? 'Assessment passed' : 'Assessment complete'}
        description={`${result.quiz.title} · submitted ${formatDateTime(attempt.submittedAt)}`}
        actions={
          <Link
            to={`/quiz/${result.quiz.id}`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-cyan-400 px-4 text-xs font-semibold text-slate-950 transition hover:bg-cyan-300"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            Retake quiz
          </Link>
        }
      />

      {autoSubmitted && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-4 py-3 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            This attempt reached the time limit and was submitted automatically.
            Unanswered questions were marked incorrect.
          </p>
        </div>
      )}

      <Card className="overflow-hidden">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[auto_1fr] lg:items-center">
          <div className="flex justify-center">
            <ScoreRing value={attempt.percentage} passed={attempt.passed} />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={attempt.passed ? 'emerald' : 'rose'} dot>
                {attempt.passed ? 'Passed' : 'Not passed'}
              </Badge>
              <Badge variant="slate">
                Pass mark {summary.passingScorePercentage}%
              </Badge>
              <Badge variant="slate">
                {attempt.score} / {attempt.maxScore} correct
              </Badge>
              {attempt.timedOut && <Badge variant="amber">Timed out</Badge>}
            </div>

            <h2 className="mt-3 text-xl font-semibold text-white">
              {attempt.passed
                ? 'Strong work — keep the streak going.'
                : 'Review the explanations and try again.'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">
              {attempt.passed
                ? 'Your best score and completion status have been saved to your progress.'
                : 'Your attempt is saved. Use the explanations below to close the gaps before your next attempt.'}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.05] p-3">
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-300">
                  <CheckCircle2 className="size-3" aria-hidden="true" /> Correct
                </p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {summary.correctCount}
                </p>
              </div>
              <div className="rounded-xl border border-rose-400/15 bg-rose-500/[0.05] p-3">
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-rose-300">
                  <XCircle className="size-3" aria-hidden="true" /> Incorrect
                </p>
                <p className="mt-1 text-lg font-semibold text-white">{incorrectCount}</p>
              </div>
              <div className="rounded-xl border border-amber-400/15 bg-amber-500/[0.05] p-3">
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-amber-300">
                  <ListChecks className="size-3" aria-hidden="true" /> Unanswered
                </p>
                <p className="mt-1 text-lg font-semibold text-white">{unansweredCount}</p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-slate-400">
                  <Clock3 className="size-3" aria-hidden="true" /> Duration
                </p>
                <p className="mt-1 text-lg font-semibold text-white">
                  {formatDuration(attempt.durationSeconds)}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <Target className="size-3.5" aria-hidden="true" />
                All modules
              </Link>
              <Link
                to="/progress"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <Trophy className="size-3.5" aria-hidden="true" />
                View progress
              </Link>
              <Link
                to={`/modules/${attempt.moduleId}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white"
              >
                Module details
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Card>

      <section>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Answer review</h2>
            <p className="mt-1 text-sm text-slate-400">
              Correct answers and explanations are now available for this attempt.
            </p>
          </div>

          <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1">
            {filterOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => setFilter(option.key)}
                className={cn(
                  'rounded-lg px-3 py-1.5 text-xs font-semibold transition',
                  filter === option.key
                    ? 'bg-white/10 text-white'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                {option.label}
                <span className="ml-1.5 text-[10px] text-slate-500">{option.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {filteredQuestions.length > 0 ? (
            filteredQuestions.map((question) => (
              <QuestionReview
                key={question.id}
                question={question}
                index={questions.findIndex((item) => item.id === question.id)}
              />
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-white/12 bg-white/[0.02] p-8 text-center text-sm text-slate-400">
              {filter === 'incorrect'
                ? 'No incorrect answers in this attempt. Nice work.'
                : 'No unanswered questions in this attempt.'}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

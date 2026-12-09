import { CheckCircle2, HelpCircle, Lightbulb, XCircle } from 'lucide-react';
import { Badge } from './Badge';
import type { GradedQuestion } from '../types/quiz';
import { cn } from '../lib/format';

const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuestionReview({
  question,
  index,
}: {
  question: GradedQuestion;
  index: number;
}) {
  const unanswered = !question.selectedOptionId;
  const status = unanswered
    ? { label: 'Unanswered', variant: 'amber' as const, icon: HelpCircle }
    : question.isCorrect
      ? { label: 'Correct', variant: 'emerald' as const, icon: CheckCircle2 }
      : { label: 'Incorrect', variant: 'rose' as const, icon: XCircle };
  const StatusIcon = status.icon;

  return (
    <article
      className={cn(
        'glass-panel rounded-2xl p-5 sm:p-6',
        question.isCorrect
          ? 'border-emerald-400/15'
          : unanswered
            ? 'border-amber-400/15'
            : 'border-rose-400/15',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
          Question {index + 1}
        </span>
        <Badge variant={status.variant} dot>
          <StatusIcon className="size-3" aria-hidden="true" />
          {status.label}
        </Badge>
      </div>

      <h3 className="mt-4 text-base font-semibold leading-relaxed text-white sm:text-lg">
        {question.prompt}
      </h3>

      <div className="mt-4 space-y-2.5">
        {question.options.map((option, optionIndex) => {
          const isCorrect = option.id === question.correctOptionId;
          const isSelected = option.id === question.selectedOptionId;
          const showWrong = isSelected && !isCorrect;

          return (
            <div
              key={option.id}
              className={cn(
                'flex items-start gap-3 rounded-xl border p-3.5',
                isCorrect
                  ? 'border-emerald-400/40 bg-emerald-500/10'
                  : showWrong
                    ? 'border-rose-400/40 bg-rose-500/10'
                    : 'border-white/8 bg-white/[0.02]',
              )}
            >
              <span
                className={cn(
                  'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border text-[10px] font-bold',
                  isCorrect
                    ? 'border-emerald-300/40 bg-emerald-400 text-emerald-950'
                    : showWrong
                      ? 'border-rose-300/40 bg-rose-400 text-rose-950'
                      : 'border-white/15 bg-white/5 text-slate-400',
                )}
              >
                {optionLetters[optionIndex] ?? optionIndex + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={cn(
                    'text-sm leading-relaxed',
                    isCorrect
                      ? 'font-medium text-emerald-100'
                      : showWrong
                        ? 'font-medium text-rose-100'
                        : 'text-slate-300',
                  )}
                >
                  {option.text}
                </p>
                {(isCorrect || isSelected) && (
                  <p
                    className={cn(
                      'mt-1 text-[10px] font-semibold uppercase tracking-wider',
                      isCorrect ? 'text-emerald-300' : 'text-rose-300',
                    )}
                  >
                    {isCorrect ? 'Correct answer' : 'Your answer'}
                  </p>
                )}
              </div>
              {isCorrect && (
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
              )}
              {showWrong && (
                <XCircle
                  className="mt-0.5 size-4 shrink-0 text-rose-300"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl border border-cyan-400/15 bg-cyan-500/[0.055] p-4">
        <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-300">
          <Lightbulb className="size-3.5" aria-hidden="true" />
          Explanation
        </p>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {question.explanation}
        </p>
      </div>
    </article>
  );
}

import { Badge } from './Badge';
import type { PublicQuestion } from '../types/quiz';
import { cn } from '../lib/format';

const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

function difficultyVariant(difficulty: string) {
  if (difficulty === 'hard') return 'rose' as const;
  if (difficulty === 'medium') return 'amber' as const;
  return 'emerald' as const;
}

export function QuestionCard({
  question,
  index,
  total,
  selectedOptionId,
  onSelect,
  disabled = false,
}: {
  question: PublicQuestion;
  index: number;
  total: number;
  selectedOptionId: string | undefined;
  onSelect: (optionId: string) => void;
  disabled?: boolean;
}) {
  return (
    <section
      className="animate-fade-in glass-panel rounded-2xl p-5 sm:p-7"
      aria-labelledby={`question-${question.id}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
          Question {index + 1} of {total}
        </span>
        <div className="flex items-center gap-2">
          <Badge variant={difficultyVariant(question.difficulty)} className="capitalize">
            {question.difficulty}
          </Badge>
          {question.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="slate" className="hidden sm:inline-flex">
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <h2
        id={`question-${question.id}`}
        className="mt-5 text-lg font-semibold leading-relaxed text-white sm:text-xl"
      >
        {question.prompt}
      </h2>

      <fieldset className="mt-6">
        <legend className="sr-only">Choose one answer</legend>
        <div className="grid gap-3">
          {question.options.map((option, optionIndex) => {
            const selected = selectedOptionId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelect(option.id)}
                disabled={disabled}
                aria-pressed={selected}
                className={cn(
                  'group flex w-full items-start gap-3.5 rounded-xl border p-3.5 text-left transition-all duration-200 sm:p-4',
                  selected
                    ? 'border-cyan-400/70 bg-cyan-500/12 shadow-lg shadow-cyan-500/10'
                    : 'border-white/10 bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.06]',
                  disabled && 'cursor-not-allowed opacity-60',
                )}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition',
                    selected
                      ? 'border-cyan-300/50 bg-cyan-400 text-slate-950'
                      : 'border-white/15 bg-white/5 text-slate-300 group-hover:border-white/30',
                  )}
                >
                  {optionLetters[optionIndex] ?? optionIndex + 1}
                </span>
                <span
                  className={cn(
                    'text-sm leading-relaxed sm:text-[15px]',
                    selected ? 'font-medium text-white' : 'text-slate-300',
                  )}
                >
                  {option.text}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
}

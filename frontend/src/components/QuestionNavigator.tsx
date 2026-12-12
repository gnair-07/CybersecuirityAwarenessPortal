import { cn } from '../lib/format';

export function QuestionNavigator({
  questionIds,
  currentIndex,
  answers,
  onNavigate,
}: {
  questionIds: string[];
  currentIndex: number;
  answers: Record<string, string>;
  onNavigate: (index: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
          Questions
        </p>
        <span className="text-xs text-slate-500">
          {Object.keys(answers).length}/{questionIds.length} answered
        </span>
      </div>

      <div className="mt-3 grid grid-cols-5 gap-2">
        {questionIds.map((questionId, index) => {
          const answered = Boolean(answers[questionId]);
          const current = index === currentIndex;
          return (
            <button
              key={questionId}
              type="button"
              onClick={() => onNavigate(index)}
              aria-label={`Go to question ${index + 1}${answered ? ', answered' : ', unanswered'}`}
              aria-current={current ? 'step' : undefined}
              className={cn(
                'flex aspect-square items-center justify-center rounded-lg border text-xs font-bold transition',
                current
                  ? 'border-cyan-300/70 bg-cyan-400/20 text-white ring-2 ring-cyan-400/40'
                  : answered
                    ? 'border-cyan-400/30 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                    : 'border-white/10 bg-white/5 text-slate-400 hover:border-white/25 hover:text-slate-200',
              )}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[10px] font-medium uppercase tracking-wider text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-cyan-400/80" /> Answered
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-sm border border-white/20 bg-white/5" /> Unanswered
        </span>
      </div>
    </div>
  );
}

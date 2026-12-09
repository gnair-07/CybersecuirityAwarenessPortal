import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { Badge } from './Badge';
import type { AttemptSummary } from '../types/quiz';
import { formatDateTime, formatDuration } from '../lib/format';

function statusMeta(attempt: AttemptSummary) {
  if (attempt.status === 'in_progress') {
    return { label: 'In progress', variant: 'sky' as const };
  }
  if (attempt.status === 'expired') {
    return { label: 'Time expired', variant: 'amber' as const };
  }
  return attempt.passed
    ? { label: 'Passed', variant: 'emerald' as const }
    : { label: 'Not passed', variant: 'rose' as const };
}

export function AttemptHistoryTable({
  attempts,
  showModule = true,
}: {
  attempts: AttemptSummary[];
  showModule?: boolean;
}) {
  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-white/10 text-[10px] uppercase tracking-[0.16em] text-slate-500">
            {showModule && <th className="px-3 py-3 font-semibold">Module</th>}
            <th className="px-3 py-3 font-semibold">Submitted</th>
            <th className="px-3 py-3 font-semibold">Score</th>
            <th className="px-3 py-3 font-semibold">Result</th>
            <th className="px-3 py-3 font-semibold">Duration</th>
            <th className="px-3 py-3 text-right font-semibold">Review</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt) => {
            const status = statusMeta(attempt);
            return (
              <tr
                key={attempt.id}
                className="border-b border-white/5 transition hover:bg-white/[0.025]"
              >
                {showModule && (
                  <td className="px-3 py-3.5">
                    <p className="font-medium text-slate-200">{attempt.moduleTitle}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{attempt.quizTitle}</p>
                  </td>
                )}
                <td className="px-3 py-3.5 text-xs text-slate-400">
                  {formatDateTime(attempt.submittedAt)}
                </td>
                <td className="px-3 py-3.5">
                  <span className="font-semibold text-white">
                    {attempt.score ?? '—'}
                  </span>
                  <span className="text-slate-500">/{attempt.maxScore ?? '—'}</span>
                  <span className="ml-2 text-xs text-slate-400">
                    {attempt.percentage !== null ? `${attempt.percentage}%` : ''}
                  </span>
                </td>
                <td className="px-3 py-3.5">
                  <Badge variant={status.variant} dot>
                    {status.label}
                  </Badge>
                </td>
                <td className="px-3 py-3.5 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="size-3.5" aria-hidden="true" />
                    {formatDuration(attempt.durationSeconds)}
                  </span>
                </td>
                <td className="px-3 py-3.5 text-right">
                  <Link
                    to={`/results/${attempt.id}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-300 transition hover:text-cyan-200"
                  >
                    View
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

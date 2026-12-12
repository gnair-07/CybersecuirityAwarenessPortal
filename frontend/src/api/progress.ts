import { request } from './client';
import type { ProgressOverview, QuizResult, UserProgress } from '../types/quiz';

export function getProgressOverview(
  userId?: string,
  signal?: AbortSignal,
): Promise<ProgressOverview> {
  const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
  return request<ProgressOverview>(`/progress${query}`, { signal });
}

export function getUserProgress(
  userId: string,
  signal?: AbortSignal,
): Promise<UserProgress> {
  return request<UserProgress>(
    `/progress/${encodeURIComponent(userId)}`,
    { signal },
  );
}

export function getAttemptResult(
  userId: string,
  attemptId: string,
  signal?: AbortSignal,
): Promise<QuizResult> {
  return request<QuizResult>(
    `/progress/${encodeURIComponent(userId)}/attempts/${encodeURIComponent(attemptId)}`,
    { signal },
  );
}

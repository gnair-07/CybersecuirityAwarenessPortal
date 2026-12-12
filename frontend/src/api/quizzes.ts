import { request } from './client';
import type { QuizPreview, QuizResult, QuizSession, QuizSummary } from '../types/quiz';

export function getQuizzes(signal?: AbortSignal): Promise<QuizSummary[]> {
  return request<QuizSummary[]>('/quizzes', { signal });
}

export function getQuiz(
  identifier: string,
  signal?: AbortSignal,
): Promise<QuizPreview> {
  return request<QuizPreview>(
    `/quizzes/${encodeURIComponent(identifier)}`,
    { signal },
  );
}

export function startQuiz(
  quizId: string,
  userId: string,
  signal?: AbortSignal,
): Promise<QuizSession> {
  return request<QuizSession>(
    `/quizzes/${encodeURIComponent(quizId)}/start`,
    { method: 'POST', body: { userId }, signal },
  );
}

export interface SubmitQuizPayload {
  userId: string;
  attemptId: string;
  answers: Record<string, string>;
}

export function submitQuiz(
  quizId: string,
  payload: SubmitQuizPayload,
): Promise<QuizResult> {
  return request<QuizResult>(
    `/quizzes/${encodeURIComponent(quizId)}/submit`,
    { method: 'POST', body: payload },
  );
}

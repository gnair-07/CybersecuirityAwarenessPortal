import { request } from './client';
import type { LearningModule, QuizSummary } from '../types/quiz';

export function getModules(signal?: AbortSignal): Promise<LearningModule[]> {
  return request<LearningModule[]>('/modules', { signal });
}

export function getModule(
  moduleId: string,
  signal?: AbortSignal,
): Promise<LearningModule> {
  return request<LearningModule>(`/modules/${encodeURIComponent(moduleId)}`, {
    signal,
  });
}

export function getQuizzes(signal?: AbortSignal): Promise<QuizSummary[]> {
  return request<QuizSummary[]>('/quizzes', { signal });
}

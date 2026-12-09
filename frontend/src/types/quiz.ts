export interface QuizSummary {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  timeLimitSeconds: number;
  questionCount: number;
  poolSize: number;
  passingScorePercentage: number;
  moduleTitle?: string;
  category?: string;
  accent?: string;
  icon?: string;
}

export interface LearningModule {
  id: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | string;
  estimatedMinutes: number;
  icon: string;
  accent: string;
  learningObjectives: string[];
  keyPoints: string[];
  quizId: string;
  quiz: QuizSummary | null;
}

export interface QuestionOption {
  id: string;
  text: string;
}

export interface PublicQuestion {
  id: string;
  prompt: string;
  difficulty: string;
  tags: string[];
  options: QuestionOption[];
}

export interface QuizPreview extends QuizSummary {
  moduleTitle: string;
  category: string;
  accent: string;
  questions: PublicQuestion[];
}

export interface QuizSessionQuiz {
  id: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  timeLimitSeconds: number;
  questionCount: number;
  passingScorePercentage: number;
}

export interface QuizSession {
  attemptId: string;
  quiz: QuizSessionQuiz;
  questions: PublicQuestion[];
  answers: Record<string, string>;
  startedAt: string;
  expiresAt: string;
  serverTime: string;
}

export interface GradedQuestion {
  id: string;
  prompt: string;
  difficulty: string;
  tags: string[];
  options: QuestionOption[];
  correctOptionId: string;
  selectedOptionId: string | null;
  isCorrect: boolean;
  explanation: string;
}

export type AttemptStatus = 'in_progress' | 'completed' | 'expired';

export interface AttemptResult {
  id: string;
  userId: string;
  quizId: string;
  moduleId: string;
  status: AttemptStatus;
  score: number;
  maxScore: number;
  percentage: number;
  passingScorePercentage: number;
  passed: boolean;
  timedOut: boolean;
  startedAt: string;
  submittedAt: string;
  expiresAt: string;
  durationSeconds: number;
}

export interface ResultSummary {
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  correctCount: number;
  incorrectCount: number;
  percentage: number;
  passingScorePercentage: number;
  passed: boolean;
}

export interface QuizResult {
  attempt: AttemptResult;
  summary: ResultSummary;
  questions: GradedQuestion[];
  quiz: {
    id: string;
    moduleId: string;
    moduleTitle: string;
    title: string;
  };
}

export interface AttemptSummary {
  id: string;
  quizId: string;
  quizTitle: string;
  moduleId: string;
  moduleTitle: string;
  status: AttemptStatus;
  score: number | null;
  maxScore: number | null;
  percentage: number | null;
  passed: boolean;
  timedOut: boolean;
  startedAt: string;
  submittedAt: string | null;
  durationSeconds: number | null;
}

export interface ActiveAttempt {
  attemptId: string;
  quizId: string;
  startedAt: string;
  expiresAt: string;
}

export interface ModuleProgress {
  moduleId: string;
  moduleTitle: string;
  moduleTagline: string;
  category: string;
  difficulty: string;
  icon: string;
  accent: string;
  quizId: string | null;
  attemptsCount: number;
  bestScorePercentage: number | null;
  lastScorePercentage: number | null;
  averageScorePercentage: number | null;
  completed: boolean;
  completedAt: string | null;
  lastAttemptAt: string | null;
  activeAttempt: ActiveAttempt | null;
  history: AttemptSummary[];
}

export interface ProgressSummary {
  totalAttempts: number;
  inProgressAttempts: number;
  passedAttempts: number;
  completedModules: number;
  totalModules: number;
  completionPercentage: number;
  averageScorePercentage: number | null;
  bestScorePercentage: number | null;
  lastActivityAt: string | null;
}

export interface UserProgress {
  userId: string;
  generatedAt: string;
  summary: ProgressSummary;
  modules: ModuleProgress[];
}

export interface ProgressOverview {
  users: Array<{
    userId: string;
    summary: ProgressSummary;
  }>;
  generatedAt: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    method?: string;
    path?: string;
    timestamp?: string;
  };
}

export interface ApiEnvelope<T> {
  data: T;
  meta?: Record<string, unknown>;
}

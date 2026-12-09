export type UserRole = 'learner' | 'admin';

export interface User {
  id: string;
  usn?: string;
  name: string;
  email: string;
  role: UserRole;
  cyberHygieneScore: number;
  streakDays: number;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LearningModule {
  id: string;
  title: string;
  category: 'phishing' | 'passwords' | 'malware' | 'social-engineering' | '2fa';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedMinutes: number;
  summary: string;
  contentMarkdown: string;
  completed?: boolean;
}

export interface QuizQuestion {
  id: string;
  moduleId: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  userId: string;
  moduleId: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
}

export interface SimulatorScenario {
  id: string;
  type: 'phishing-email' | 'social-engineering';
  title: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  isPhishing: boolean;
  redFlags: string[];
  explanation: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt?: string;
}

export interface UserProgress {
  userId: string;
  completedModuleIds: string[];
  totalModules: number;
  completionPercentage: number;
  cyberHygieneScore: number;
  streakDays: number;
  badges: Badge[];
  recentAttempts: QuizAttempt[];
}

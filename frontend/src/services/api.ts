import type {
  AuthResponse,
  LearningModule,
  QuizAttempt,
  QuizQuestion,
  SimulatorScenario,
  User,
  UserProgress,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const AUTH_TOKEN_KEY = 'cap.auth.token';
export const AUTH_USER_KEY = 'cap.auth.user';
export const AUTH_UNAUTHORIZED_EVENT = 'cap:auth-unauthorized';

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
  headers?: Record<string, string>;
};

function getStoredToken(): string | null {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getStoredUser(): User | null {
  const raw = localStorage.getItem(AUTH_USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function persistAuth(token: string, user: User): void {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

export function clearAuthStorage(): void {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

function notifyUnauthorized(): void {
  clearAuthStorage();
  window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, headers = {} } = options;

  const requestHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  };

  if (auth) {
    const token = getStoredToken();
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: requestHeaders,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data: unknown = isJson ? await response.json().catch(() => null) : await response.text().catch(() => null);

  if (response.status === 401 && auth) {
    notifyUnauthorized();
  }

  if (!response.ok) {
    const message =
      typeof data === 'object' &&
      data !== null &&
      'message' in data &&
      typeof (data as { message?: unknown }).message === 'string'
        ? (data as { message: string }).message
        : `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export const authApi = {
  register(payload: { name: string; email: string; password: string; usn?: string }) {
    return request<AuthResponse>('/auth/register', { method: 'POST', body: payload, auth: false });
  },
  login(payload: { email: string; password: string }) {
    return request<AuthResponse>('/auth/login', { method: 'POST', body: payload, auth: false });
  },
  me() {
    return request<{ user: User }>('/auth/me', { method: 'GET', auth: true });
  },
};

export const modulesApi = {
  list() {
    return request<LearningModule[] | { message: string }>('/modules', { method: 'GET' });
  },
  getById(id: string) {
    return request<LearningModule>(`/modules/${encodeURIComponent(id)}`, { method: 'GET' });
  },
  complete(id: string) {
    return request<{ message: string }>(`/modules/${encodeURIComponent(id)}/complete`, { method: 'POST' });
  },
};

export const quizzesApi = {
  getByModuleId(moduleId: string) {
    return request<QuizQuestion[] | { message: string }>(`/quizzes/${encodeURIComponent(moduleId)}`, {
      method: 'GET',
    });
  },
  submitAttempt(
    moduleId: string,
    payload: { answers: Array<{ questionId: string; selectedIndex: number }> },
  ) {
    return request<QuizAttempt | { message: string }>(`/quizzes/${encodeURIComponent(moduleId)}/attempt`, {
      method: 'POST',
      body: payload,
    });
  },
};

export const simulatorApi = {
  listScenarios() {
    return request<SimulatorScenario[] | { message: string }>('/simulator', { method: 'GET' });
  },
  submitAnswer(scenarioId: string, payload: { identifiedAsPhishing: boolean }) {
    return request<{ correct: boolean; explanation: string } | { message: string }>(
      `/simulator/${encodeURIComponent(scenarioId)}/answer`,
      { method: 'POST', body: payload },
    );
  },
};

export const progressApi = {
  getMyProgress() {
    return request<UserProgress | { message: string }>('/progress/me', { method: 'GET' });
  },
  getAdminSummary() {
    return request<{ message: string } | Record<string, unknown>>('/progress/admin/summary', { method: 'GET' });
  },
};

import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { Badge, LearningModule, QuizAttempt, User, UserProgress, UserRole } from '../types';

export interface DbUser extends User {
  passwordHash: string;
}

interface DbShape {
  users: DbUser[];
  modules: LearningModule[];
  quiz_attempts: QuizAttempt[];
  user_progress: UserProgress[];
  badges: Badge[];
}

const DATA_DIR = path.join(__dirname, '../../data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB: DbShape = {
  users: [],
  modules: [],
  quiz_attempts: [],
  user_progress: [],
  badges: [],
};

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readDb(): DbShape {
  ensureDataDir();
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    return { ...DEFAULT_DB };
  }

  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<DbShape>;
    return {
      users: parsed.users ?? [],
      modules: parsed.modules ?? [],
      quiz_attempts: parsed.quiz_attempts ?? [],
      user_progress: parsed.user_progress ?? [],
      badges: parsed.badges ?? [],
    };
  } catch {
    // If the file is corrupted, reset to a safe default state.
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    return { ...DEFAULT_DB };
  }
}

function writeDb(db: DbShape): void {
  ensureDataDir();
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function seedDefaultUser(
  db: DbShape,
  data: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    cyberHygieneScore: number;
    streakDays: number;
  },
): void {
  const existing = db.users.find((u) => u.email.toLowerCase() === data.email.toLowerCase());
  if (existing) {
    return;
  }

  const user: DbUser = {
    id: generateId('usr'),
    name: data.name,
    email: data.email.toLowerCase(),
    role: data.role,
    cyberHygieneScore: data.cyberHygieneScore,
    streakDays: data.streakDays,
    createdAt: nowIso(),
    passwordHash: bcrypt.hashSync(data.password, 10),
  };

  db.users.push(user);

  // Ensure a matching progress record exists for seeded users.
  const progress: UserProgress = {
    userId: user.id,
    completedModuleIds: [],
    totalModules: 0,
    completionPercentage: 0,
    cyberHygieneScore: user.cyberHygieneScore,
    streakDays: user.streakDays,
    badges: [],
    recentAttempts: [],
  };
  db.user_progress.push(progress);
}

export function initializeDatabase(): void {
  const db = readDb();

  seedDefaultUser(db, {
    name: 'Demo Learner',
    email: 'learner@portal.edu',
    password: 'Learner@123',
    role: 'learner',
    cyberHygieneScore: 72,
    streakDays: 4,
  });

  seedDefaultUser(db, {
    name: 'Portal Admin',
    email: 'admin@portal.edu',
    password: 'Admin@123',
    role: 'admin',
    cyberHygieneScore: 100,
    streakDays: 12,
  });

  writeDb(db);
}

export function getDb(): DbShape {
  return readDb();
}

export function saveDb(db: DbShape): void {
  writeDb(db);
}

export function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  usn?: string;
}): DbUser {
  const db = readDb();
  const normalizedEmail = input.email.toLowerCase();
  const exists = db.users.some((u) => u.email.toLowerCase() === normalizedEmail);
  if (exists) {
    const err = new Error('EMAIL_IN_USE');
    throw err;
  }

  const user: DbUser = {
    id: generateId('usr'),
    name: input.name.trim(),
    email: normalizedEmail,
    usn: input.usn?.trim() || undefined,
    role: input.role,
    cyberHygieneScore: 0,
    streakDays: 0,
    createdAt: nowIso(),
    passwordHash: bcrypt.hashSync(input.password, 10),
  };

  db.users.push(user);

  const progress: UserProgress = {
    userId: user.id,
    completedModuleIds: [],
    totalModules: 0,
    completionPercentage: 0,
    cyberHygieneScore: 0,
    streakDays: 0,
    badges: [],
    recentAttempts: [],
  };
  db.user_progress.push(progress);

  writeDb(db);
  return user;
}

export function findUserByEmail(email: string): DbUser | undefined {
  const db = readDb();
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function findUserById(id: string): DbUser | undefined {
  const db = readDb();
  return db.users.find((u) => u.id === id);
}

export function toPublicUser(user: DbUser): User {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { createUser, findUserByEmail, toPublicUser } from '../db/database';
import { signAuthToken } from '../middleware/authMiddleware';
import { AuthResponse, User } from '../types';

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function sanitizeUser(user: User): User {
  return user;
}

export async function register(req: Request, res: Response): Promise<void> {
  try {
    const { name, email, password, usn } = req.body as {
      name?: string;
      email?: string;
      password?: string;
      usn?: string;
    };

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ message: 'Name is required (minimum 2 characters).' });
      return;
    }

    if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ message: 'A valid email address is required.' });
      return;
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ message: 'Password must be at least 8 characters long.' });
      return;
    }

    if (usn !== undefined && (typeof usn !== 'string' || usn.trim().length === 0)) {
      res.status(400).json({ message: 'USN must be a non-empty string when provided.' });
      return;
    }

    const user = createUser({
      name: name.trim(),
      email: email.trim(),
      password,
      role: 'learner',
      usn: usn?.trim(),
    });

    const publicUser = toPublicUser(user);
    const token = signAuthToken(publicUser);
    const payload: AuthResponse = { token, user: sanitizeUser(publicUser) };

    res.status(201).json(payload);
  } catch (error) {
    if (error instanceof Error && error.message === 'EMAIL_IN_USE') {
      res.status(409).json({ message: 'An account with this email already exists.' });
      return;
    }

    console.error('Register error:', error);
    res.status(500).json({ message: 'Failed to register user.' });
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || typeof email !== 'string' || !isValidEmail(email.trim())) {
      res.status(400).json({ message: 'A valid email address is required.' });
      return;
    }

    if (!password || typeof password !== 'string' || password.length === 0) {
      res.status(400).json({ message: 'Password is required.' });
      return;
    }

    const user = findUserByEmail(email.trim());
    if (!user) {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      res.status(401).json({ message: 'Invalid email or password.' });
      return;
    }

    const publicUser = toPublicUser(user);
    const token = signAuthToken(publicUser);
    const payload: AuthResponse = { token, user: sanitizeUser(publicUser) };

    res.status(200).json(payload);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Failed to log in.' });
  }
}

export async function me(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required.' });
    return;
  }

  res.status(200).json({ user: req.user });
}

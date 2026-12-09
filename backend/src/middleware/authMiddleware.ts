import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { findUserById, toPublicUser } from '../db/database';
import { User, UserRole } from '../types';

export interface AuthTokenPayload {
  sub: string;
  role: UserRole;
  email: string;
  iat?: number;
  exp?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: User;
      auth?: AuthTokenPayload;
    }
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }
  // Development fallback so the scaffold boots without extra setup.
  return 'dev-insecure-secret-change-me';
}

export function signAuthToken(user: User): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    role: user.role,
    email: user.email,
  };

  return jwt.sign(payload, getJwtSecret(), { expiresIn: '7d' });
}

export function verifyToken(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Authentication required. Provide a valid Bearer token.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ message: 'Authentication required. Provide a valid Bearer token.' });
    return;
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret()) as AuthTokenPayload;
    const dbUser = findUserById(decoded.sub);

    if (!dbUser) {
      res.status(401).json({ message: 'Invalid or expired token.' });
      return;
    }

    req.auth = decoded;
    req.user = toPublicUser(dbUser);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ message: 'Authentication required.' });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ message: 'You do not have permission to access this resource.' });
      return;
    }

    next();
  };
}

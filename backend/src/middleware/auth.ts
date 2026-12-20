import type { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../services/token.service';
import { User } from '../models/User';
import { AppError } from '../utils/errors';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'user' | 'admin';
    firstName: string;
    lastName: string;
  };
}

export async function requireAuth(req: AuthRequest, _res: Response, next: NextFunction) {
  try {
    let token: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else if (req.cookies?.dy_access) {
      token = req.cookies.dy_access;
    }

    if (!token) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select('email role status firstName lastName deletedAt').lean();
    if (!user || user.deletedAt) {
      return next(new AppError('Account not found', 401, 'UNAUTHORIZED'));
    }
    if (user.status === 'suspended') {
      return next(new AppError('Account suspended. Please contact support.', 403, 'ACCOUNT_SUSPENDED'));
    }

    req.user = {
      id: String(user._id),
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
    };
    next();
  } catch (err: any) {
    return next(new AppError('Invalid or expired session token', 401, 'TOKEN_EXPIRED'));
  }
}

export function requireAdmin(req: AuthRequest, _res: Response, next: NextFunction) {
  if (!req.user) {
    return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
  }
  if (req.user.role !== 'admin') {
    return next(new AppError('Administrator access required', 403, 'FORBIDDEN'));
  }
  next();
}

import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { UnauthorizedError } from '../utils/errors';
import type { AuthUser } from '../types/express';
import { ForbiddenError } from "../utils/errors";

interface JwtPayload {
   id: number;
   username: string;
   role: 'admin';
}

export function signToken(user: AuthUser): string {
   const payload = { id: user.id, username: user.username, role: user.role };
   // An empty / "never" expiry means the session lasts until the admin logs out
   // manually — there is no automatic expiration.
   const expiresIn = env.jwt.expiresIn;
   const options: jwt.SignOptions =
      !expiresIn || expiresIn === 'never'
         ? {}
         : { expiresIn: expiresIn as jwt.SignOptions['expiresIn'] };
   return jwt.sign(payload, env.jwt.secret, options);
}

/**
 * Requires a valid bearer token. Attaches req.user or throws 401.
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
   const header = req.headers.authorization;
   if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedError('Требуется токен авторизации');
   }
   const token = header.slice('Bearer '.length).trim();
   try {
      const payload = jwt.verify(token, env.jwt.secret) as JwtPayload;
      req.user = { id: payload.id, username: payload.username, role: payload.role };
      next();
   } catch {
      throw new UnauthorizedError('Недействительный токен');
   }
}

/**
 * Optional auth: attaches req.user when a valid token is present, otherwise
 * continues as a guest. Used by endpoints shared between guests and admins.
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
   const header = req.headers.authorization;
   if (header && header.startsWith('Bearer ')) {
      const token = header.slice('Bearer '.length).trim();
      try {
         const payload = jwt.verify(token, env.jwt.secret) as JwtPayload;
         req.user = { id: payload.id, username: payload.username, role: payload.role };
      } catch {
         /* ignore invalid token for optional auth */
      }
   }
   next();
}

/** Blocks anyone who is not an admin (guests get 403). */
export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
   if (!req.user) return next(new UnauthorizedError('Требуется вход'));
   if (req.user.role !== 'admin') {
      return next(new ForbiddenError('Требуются права администратора'));
   }
   next();
};

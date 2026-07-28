import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/user.repository';
import { signToken } from '../middleware/auth';
import { UnauthorizedError } from '../utils/errors';
import type { LoginInput } from '../validators/auth.validators';
import type { AuthUser } from '../types/express';
import { env } from '../config/env';

export class AuthService {
   async login(username: string, password: string) {
      // Guest — credentials come from .env, not the database.
      if (username === env.guest.username && password === env.guest.password) {
         const guest = { id: 0, username: env.guest.username, role: 'guest' as const };
         return { token: signToken(guest), user: guest };
      }

      // Admin — stored in the database.
      const user = await userRepository.findByUsername(username);
      if (!user) throw new UnauthorizedError('Неверное имя пользователя или пароль');

      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) throw new UnauthorizedError('Неверное имя пользователя или пароль');

      const authUser = { id: user.id, username: user.username, role: user.role };
      return { token: signToken(authUser), user: authUser };
   }

   async hashPassword(plain: string): Promise<string> {
      return bcrypt.hash(plain, 10);
   }
}

export const authService = new AuthService();

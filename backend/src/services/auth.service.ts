import bcrypt from 'bcryptjs';
import { userRepository } from '../repositories/user.repository';
import { signToken } from '../middleware/auth';
import { env } from '../config/env';
import { UnauthorizedError } from '../utils/errors';
import type { AuthUser } from '../types/express';

export class AuthService {
  async login(username: string, password: string): Promise<{ token: string; user: AuthUser }> {
    // Guest — credentials come from .env, not the database.
    if (username === env.guest.username && password === env.guest.password) {
      const guest: AuthUser = { id: 0, username: env.guest.username, role: 'guest' };
      return { token: signToken(guest), user: guest };
    }

    // Admin — stored in the database.
    const user = await userRepository.findByUsername(username);
    if (!user) {
      // Same message for missing user / wrong password to avoid enumeration.
      throw new UnauthorizedError('Неверное имя пользователя или пароль');
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError('Неверное имя пользователя или пароль');
    }

    const authUser: AuthUser = { id: user.id, username: user.username, role: user.role };
    return { token: signToken(authUser), user: authUser };
  }

  async hashPassword(plain: string): Promise<string> {
    return bcrypt.hash(plain, 10);
  }
}

export const authService = new AuthService();

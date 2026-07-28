import { z } from 'zod';

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Укажите имя пользователя').max(50),
  password: z.string().min(1, 'Укажите пароль').max(200),
});

export type LoginInput = z.infer<typeof loginSchema>;

import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { asyncHandler } from '../utils/asyncHandler';

export const authController = {
   login: asyncHandler(async (req: Request, res: Response) => {
      const result = await authService.login(req.body.username, req.body.password);
      res.json(result);
   }),

   // JWT is stateless; logout is handled client-side by discarding the token.
   // This endpoint exists for API symmetry and future token-blacklist support.
   logout: asyncHandler(async (_req: Request, res: Response) => {
      res.json({ success: true, message: 'Вы вышли из системы' });
   }),

   me: asyncHandler(async (req: Request, res: Response) => {
      res.json({ user: req.user });
   }),
};

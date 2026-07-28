import { Request, Response } from 'express';
import { statsService } from '../services/stats.service';
import { asyncHandler } from '../utils/asyncHandler';

export const statsController = {
  dashboard: asyncHandler(async (_req: Request, res: Response) => {
    const stats = await statsService.dashboard();
    res.json(stats);
  }),

  auditLog: asyncHandler(async (req: Request, res: Response) => {
    const result = await statsService.auditLog(req.query as { page?: number; limit?: number });
    res.json(result);
  }),
};

import { Request, Response, NextFunction, RequestHandler } from 'express';

/**
 * Wraps async route handlers so thrown errors flow to the error middleware
 * without repetitive try/catch in every controller.
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

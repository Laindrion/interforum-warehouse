import { Request, Response, NextFunction } from 'express';
import { MulterError } from 'multer';
import { ValidationError as SequelizeValidationError, UniqueConstraintError } from 'sequelize';
import { HttpError } from '../utils/errors';
import { env } from '../config/env';

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: { message: `Route not found: ${req.method} ${req.originalUrl}` },
  });
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    res.status(err.statusCode).json({
      error: { message: err.message, details: err.details ?? undefined },
    });
    return;
  }

  if (err instanceof UniqueConstraintError) {
    res.status(409).json({
      error: {
        message: 'Запись с такими значениями уже существует',
        details: err.errors.map((e) => ({ field: e.path, message: e.message })),
      },
    });
    return;
  }

  if (err instanceof SequelizeValidationError) {
    res.status(400).json({
      error: {
        message: 'Ошибка валидации',
        details: err.errors.map((e) => ({ field: e.path, message: e.message })),
      },
    });
    return;
  }

  if (err instanceof MulterError) {
    res.status(400).json({ error: { message: `Upload error: ${err.message}` } });
    return;
  }

  // Unknown error
  // eslint-disable-next-line no-console
  console.error('[Unhandled Error]', err);
  res.status(500).json({
    error: {
      message: 'Внутренняя ошибка сервера',
      details: env.isProduction ? undefined : String(err),
    },
  });
}

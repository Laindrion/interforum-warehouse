import rateLimit from 'express-rate-limit';

// Strict limiter for authentication endpoints to slow brute-force attempts.
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Слишком много попыток входа. Повторите позже.' } },
});

// General API limiter to protect against abuse.
export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: { message: 'Слишком много запросов. Пожалуйста, помедленнее.' } },
});

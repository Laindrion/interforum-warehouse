import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function toInt(value: string, fallback: number): number {
  const parsed = parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: toInt(process.env.PORT ?? '4000', 4000),
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',

  db: {
    host: required('DB_HOST', 'localhost'),
    port: toInt(process.env.DB_PORT ?? '5432', 5432),
    name: required('DB_NAME', 'ewarehouse'),
    user: required('DB_USER', 'postgres'),
    password: required('DB_PASSWORD', 'postgres'),
  },

  jwt: {
    secret: required('JWT_SECRET', 'dev_insecure_secret_change_me'),
    // Sessions do not expire automatically; the admin stays logged in until
    // they log out manually. Set a duration like '7d' to re-enable expiry.
    expiresIn: process.env.JWT_EXPIRES_IN ?? 'never',
  },

  uploads: {
    dir: process.env.UPLOAD_DIR ?? 'uploads',
    absoluteDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR ?? 'uploads'),
    maxFileSizeBytes: toInt(process.env.MAX_FILE_SIZE_MB ?? '5', 5) * 1024 * 1024,
  },

  seed: {
    adminUsername: process.env.SEED_ADMIN_USERNAME ?? 'admin',
    adminPassword: process.env.SEED_ADMIN_PASSWORD ?? 'admin123',
  },

  // Guest account for read-only browsing. Credentials live here (not the DB),
  // so no migration is needed — change them in .env.
  guest: {
    username: process.env.GUEST_USERNAME ?? 'guest',
    password: process.env.GUEST_PASSWORD ?? 'guest123',
  },
};

export type Env = typeof env;

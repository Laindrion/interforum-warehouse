import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { randomBytes } from 'crypto';
import { env } from '../config/env';
import { BadRequestError } from '../utils/errors';

// Ensure upload directory exists.
if (!fs.existsSync(env.uploads.absoluteDir)) {
  fs.mkdirSync(env.uploads.absoluteDir, { recursive: true });
}

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploads.absoluteDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const unique = `${Date.now()}-${randomBytes(8).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

export const uploadImages = multer({
  storage,
  limits: { fileSize: env.uploads.maxFileSizeBytes, files: 10 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new BadRequestError(`Unsupported file type: ${file.mimetype}`));
      return;
    }
    cb(null, true);
  },
});

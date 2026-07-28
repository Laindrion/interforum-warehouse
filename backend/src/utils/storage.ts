import fs from 'fs';
import path from 'path';
import { env } from '../config/env';

/**
 * Storage abstraction. Currently backed by the local filesystem, but the
 * public surface (publicUrl / remove) is all the rest of the app depends on,
 * so swapping in S3 later only requires changing this file.
 */
export const storage = {
  /** Public URL path for a stored filename. */
  publicUrl(filename: string | null | undefined): string | null {
    if (!filename) return null;
    // Already an absolute URL (e.g. if S3 is wired in later).
    if (/^https?:\/\//i.test(filename)) return filename;
    return `/${env.uploads.dir}/${filename}`;
  },

  /** Absolute path of a stored file on disk (null for remote URLs). */
  localPath(filename: string | null | undefined): string | null {
    if (!filename || /^https?:\/\//i.test(filename)) return null;
    return path.join(env.uploads.absoluteDir, path.basename(filename));
  },

  /** Remove a stored file by filename (best-effort). */
  async remove(filename: string | null | undefined): Promise<void> {
    if (!filename || /^https?:\/\//i.test(filename)) return;
    const full = path.join(env.uploads.absoluteDir, path.basename(filename));
    try {
      await fs.promises.unlink(full);
    } catch {
      /* ignore missing files */
    }
  },
};

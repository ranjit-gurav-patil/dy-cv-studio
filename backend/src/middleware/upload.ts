import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { randomToken } from '../utils/crypto';
import { AppError } from '../utils/errors';

if (!fs.existsSync(env.uploadDir)) {
  fs.mkdirSync(env.uploadDir, { recursive: true });
}

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'application/pdf',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, env.uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().replace(/[^.a-z0-9]/g, '') || '.bin';
    cb(null, `${Date.now()}-${randomToken(8)}${ext}`);
  },
});

export const uploadSingle = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new AppError('Unsupported file type. Allowed: JPEG, PNG, WEBP, GIF, PDF.', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
}).single('file');

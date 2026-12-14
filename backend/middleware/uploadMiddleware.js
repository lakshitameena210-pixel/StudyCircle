import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { AppError } from './errorMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..');

export const RESOURCES_UPLOAD_DIR = path.join(BACKEND_ROOT, 'uploads', 'resources');
export const AVATARS_UPLOAD_DIR = path.join(BACKEND_ROOT, 'uploads', 'avatars');

fs.mkdirSync(RESOURCES_UPLOAD_DIR, { recursive: true });
fs.mkdirSync(AVATARS_UPLOAD_DIR, { recursive: true });

const ALLOWED_RESOURCE_EXTENSIONS = new Set([
  '.pdf',
  '.txt',
  '.md',
  '.doc',
  '.docx',
  '.ppt',
  '.pptx',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
]);

const ALLOWED_RESOURCE_MIMES = new Set([
  'application/pdf',
  'text/plain',
  'text/markdown',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/octet-stream',
]);

const ALLOWED_AVATAR_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const ALLOWED_AVATAR_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);

const resourceStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, RESOURCES_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_RESOURCE_EXTENSIONS.has(ext) ? ext : '.bin';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

const avatarStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, AVATARS_UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ALLOWED_AVATAR_EXTENSIONS.has(ext) ? ext : '.png';
    cb(null, `${crypto.randomUUID()}${safeExt}`);
  },
});

export const uploadResourceFile = multer({
  storage: resourceStorage,
  limits: {
    fileSize: env.maxFileSizeBytes,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_RESOURCE_EXTENSIONS.has(ext) || !ALLOWED_RESOURCE_MIMES.has(file.mimetype)) {
      return cb(
        new AppError(
          'Unsupported file type. Allowed formats: PDF, TXT, MD, DOC, DOCX, PPT, PPTX, PNG, JPG, WEBP.',
          400
        )
      );
    }
    cb(null, true);
  },
});

export const uploadAvatarFile = multer({
  storage: avatarStorage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_AVATAR_EXTENSIONS.has(ext) || !ALLOWED_AVATAR_MIMES.has(file.mimetype)) {
      return cb(new AppError('Invalid avatar format. Allowed formats: PNG, JPG, JPEG, WEBP.', 400));
    }
    cb(null, true);
  },
});

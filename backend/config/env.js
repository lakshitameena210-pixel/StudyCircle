import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const runtimeFallbackSecret = crypto.randomBytes(32).toString('hex');

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/studycircle',
  jwtSecret: process.env.JWT_SECRET || runtimeFallbackSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: (process.env.CLIENT_URL || 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  maxFileSizeBytes: (Number(process.env.MAX_FILE_SIZE_MB) || 10) * 1024 * 1024,
};
console.log('Mongo URI loaded:', Boolean(process.env.MONGO_URI));
console.log(
  'Mongo URI starts correctly:',
  process.env.MONGO_URI?.startsWith('mongodb+srv://') ||
  process.env.MONGO_URI?.startsWith('mongodb://')
);
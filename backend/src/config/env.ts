import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const isProd = process.env.NODE_ENV === 'production';

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd,
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  apiUrl: process.env.API_URL || 'http://localhost:5000',
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dysonway_cv',

  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || (isProd ? '' : 'dev_dysonway_access_secret_change_in_prod_32chars'),
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || (isProd ? '' : 'dev_dysonway_refresh_secret_change_in_prod_32chars'),
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || '30d',
  cookieSecret: process.env.COOKIE_SECRET || 'dev_dysonway_cookie_secret',
  cookieDomain: process.env.COOKIE_DOMAIN || undefined,

  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback',

  linkedinClientId: process.env.LINKEDIN_CLIENT_ID || '',
  linkedinClientSecret: process.env.LINKEDIN_CLIENT_SECRET || '',
  linkedinCallbackUrl: process.env.LINKEDIN_CALLBACK_URL || 'http://localhost:5000/api/auth/linkedin/callback',

  smtpHost: process.env.SMTP_HOST || '',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  emailFrom: process.env.EMAIL_FROM || 'noreply@dysonway.app',

  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
  geminiApiKey: process.env.GEMINI_API_KEY || '',

  puppeteerExecutablePath: process.env.PUPPETEER_EXECUTABLE_PATH || '',

  storageDriver: process.env.STORAGE_DRIVER || 'local',
  uploadDir: process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads'),
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB || 5),

  adminEmail: process.env.ADMIN_EMAIL || 'admin@dysonway.app',
  adminPassword: process.env.ADMIN_PASSWORD || 'ChangeMe!Admin2026',
};

if (isProd && (!env.jwtAccessSecret || !env.jwtRefreshSecret)) {
  throw new Error('JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be set in production.');
}

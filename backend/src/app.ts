import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import passport from 'passport';
import { env } from './config/env';
import { isDbConnected } from './config/db';
import { configurePassport } from './config/passport';
import { mongoSanitize } from './middleware/sanitize';
import { apiLimiter } from './middleware/rateLimit';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import resumeRoutes from './routes/resume.routes';
import templateRoutes from './routes/template.routes';
import themeRoutes from './routes/theme.routes';
import exportRoutes from './routes/export.routes';
import aiRoutes from './routes/ai.routes';
import adminRoutes from './routes/admin.routes';
import uploadRoutes from './routes/upload.routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        const allowed = [env.clientUrl, 'http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];
        if (allowed.includes(origin) || origin.endsWith('.onrender.com')) return cb(null, true);
        return cb(null, false);
      },
      credentials: true,
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser(env.cookieSecret));
  app.use(mongoSanitize);

  if (!env.isProd) {
    app.use(morgan('dev'));
  }

  configurePassport();
  app.use(passport.initialize());

  // Static uploads directory
  app.use('/uploads', express.static(env.uploadDir, { maxAge: '7d' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'dysonway-cv-api',
      dbConnected: isDbConnected(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth', authRoutes);
  app.use('/api/profile', profileRoutes);
  app.use('/api/resumes', resumeRoutes);
  app.use('/api/templates', templateRoutes);
  app.use('/api/themes', themeRoutes);
  app.use('/api/export', exportRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/uploads', uploadRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { FRONTEND_ORIGIN } from '../config/env.js';
import { errorHandler } from '../middleware/error-handler.js';
import { notFound } from '../middleware/not-found.js';
import authRoutes from '../routes/auth.routes.js';
import conversationRoutes from '../routes/conversation.routes.js';
import healthRoutes from '../routes/health.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api/auth', authRoutes);
  app.use('/api/conversations', conversationRoutes);
  app.use('/api/health', healthRoutes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

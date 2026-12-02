import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import { errorHandler } from '../middleware/error-handler.js';
import { notFound } from '../middleware/not-found.js';
import healthRoutes from '../routes/health.routes.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());

  app.use('/api/health', healthRoutes);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}

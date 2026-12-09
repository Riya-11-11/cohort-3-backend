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

  //Security-related middleware
  app.disable('x-powered-by'); // Disable the 'X-Powered-By' header for security reasons
  app.use(helmet()); // Use Helmet to set various HTTP headers for security
  app.use(cors({ origin: FRONTEND_ORIGIN, credentials: true })); // Enable CORS for the specified frontend origin and allow credentials
  
  // Middleware for parsing JSON and cookies
  app.use(express.json({ limit: '1mb' })); // Limit the size of incoming JSON payloads to 1MB
  app.use(cookieParser()); // Parse cookies attached to the request

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/conversations', conversationRoutes);
  app.use('/api/health', healthRoutes);

  // Error handling middleware
  app.use(notFound); // Handle 404 errors
  app.use(errorHandler); // Handle other errors

  return app;
}

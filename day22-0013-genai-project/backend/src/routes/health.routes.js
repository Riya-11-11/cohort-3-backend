import mongoose from 'mongoose';
import { Router } from 'express';

const router = Router();

router.get('/', (request, response) => {
  const databaseState = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  }[mongoose.connection.readyState] || 'unknown';
  const isReady = databaseState === 'connected';

  response.status(isReady ? 200 : 503).json({
    success: isReady,
    status: isReady ? 'ok' : 'degraded',
    server: 'ok',
    database: databaseState,
  });
});

export default router;

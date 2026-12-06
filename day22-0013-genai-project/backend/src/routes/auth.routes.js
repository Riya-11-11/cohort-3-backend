import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { currentUser, login, logout, register } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/authenticate.js';
import { requireTrustedOrigin } from '../middleware/require-trusted-origin.js';
import { validateLogin, validateRegistration } from '../middleware/validate-auth.js';

const router = Router();

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
});

router.use(authRateLimit);
router.post('/register', validateRegistration, register);
router.post('/login', validateLogin, login);
router.post('/logout', requireTrustedOrigin, logout);
router.get('/me', authenticate, currentUser);

export default router;

import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  currentUser,
  login,
  logout,
  register,
} from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireTrustedOrigin } from "../middleware/require-trusted-origin.js";
import {
  validateLogin,
  validateRegistration,
} from "../middleware/validate-auth.js";

const router = Router();

const rateLimitMessage = 'Too many requests. Please try again later.';

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  message: rateLimitMessage,
  limit: 10, // Limit each IP to 10 requests per windowMs
  standardHeaders: "draft-8", // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  handler: (request, response) =>
    response.status(429).json({ success: false, message: rateLimitMessage }),
});

router.post("/register", requireTrustedOrigin, authRateLimit, validateRegistration, register);
router.post("/login", requireTrustedOrigin, authRateLimit, validateLogin, login);
router.post("/logout", requireTrustedOrigin, authRateLimit, logout);
router.get("/me", authenticate, currentUser);

export default router;

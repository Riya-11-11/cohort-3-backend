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

//Rate limiting controls how many requests a client can make within a specified time period.
const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  message: "Too many requests from this IP, please try again after 15 minutes.",
  limit: 10, // Limit each IP to 10 requests per windowMs
  standardHeaders: "draft-8", // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

router.use(authRateLimit);
router.post("/register", requireTrustedOrigin, validateRegistration, register);
router.post("/login", requireTrustedOrigin, validateLogin, login);
router.post("/logout", requireTrustedOrigin, logout);
router.get("/me", authenticate, currentUser);

export default router;

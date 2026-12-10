import { Router } from "express";
import {
  createConversation,
  deleteConversation,
  getConversation,
  getConversations,
  updateConversation,
} from "../controllers/conversation.controller.js";
import {
  createMessage,
  getMessages,
} from "../controllers/message.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import { requireTrustedOrigin } from "../middleware/require-trusted-origin.js";
import {
  validateCreateMessage,
  validateMessagePagination,
} from "../middleware/validate-message.js";
import {
  validateConversationId,
  validateConversationPagination,
  validateCreateConversation,
  validateUpdateConversation,
} from "../middleware/validate-conversation.js";

const router = Router();

// Apply the authenticate middleware to all routes in this router. This ensures that only authenticated users can access these routes.
router.use(authenticate);
router.get("/", validateConversationPagination, getConversations);
router.post(
  "/",
  requireTrustedOrigin,
  validateCreateConversation,
  createConversation,
);
router.post(
  "/:conversationId/messages",
  requireTrustedOrigin,
  validateConversationId,
  validateCreateMessage,
  createMessage,
);
router.get(
  "/:conversationId/messages",
  validateConversationId,
  validateMessagePagination,
  getMessages,
);
router.get("/:conversationId", validateConversationId, getConversation);
router.patch(
  "/:conversationId",
  requireTrustedOrigin,
  validateConversationId,
  validateUpdateConversation,
  updateConversation,
);
router.delete(
  "/:conversationId",
  requireTrustedOrigin,
  validateConversationId,
  deleteConversation,
);

export default router;

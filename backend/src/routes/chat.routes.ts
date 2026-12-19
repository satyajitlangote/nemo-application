import { Router } from "express";
import { CHAT_MESSAGES } from "../lib/chat-error.js";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { getHistory, sendMessage } from "../services/chat.service.js";
import { deleteConversation, deleteAllConversations, listConversations } from "../services/conversation.service.js";
import { conversationIdSchema, sendMessageSchema } from "../validation/chat.schema.js";

// Nemo chat: list, open, continue and delete conversations, plus one send
// endpoint that starts a conversation when the body names none.
export const chatRouter = Router();

chatRouter.get(
  "/conversations",
  requireAuth,
  handleRoute(async (request, response) => {
    sendJson(response, 200, { conversations: await listConversations(request.userId) });
  }),
);

chatRouter.get(
  "/conversations/:id/messages",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = conversationIdSchema.safeParse(request.params.id);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const history = await getHistory(request.userId, parsed.data);
    if (!history) {
      sendError(response, 404, CHAT_MESSAGES.conversationNotFound);
      return;
    }
    sendJson(response, 200, history);
  }),
);

chatRouter.post(
  "/messages",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = sendMessageSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    sendJson(response, 200, await sendMessage(request.userId, parsed.data));
  }),
);

chatRouter.delete(
  "/conversations",
  requireAuth,
  handleRoute(async (request, response) => {
    sendJson(response, 200, { deleted: await deleteAllConversations(request.userId) });
  }),
);

chatRouter.delete(
  "/conversations/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = conversationIdSchema.safeParse(request.params.id);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const deleted = await deleteConversation(request.userId, parsed.data);
    if (!deleted) {
      sendError(response, 404, CHAT_MESSAGES.conversationNotFound);
      return;
    }
    sendJson(response, 200, { deleted: true });
  }),
);

import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { buildAiContext } from "../services/ai-context.service.js";
import { monthParamSchema } from "../validation/summary.schema.js";

// What the assistant is allowed to know about a month. Mounted at /api/ai,
// so the path here is /context. Built fresh from the database every call.
export const aiContextRouter = Router();

aiContextRouter.get(
  "/context",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = monthParamSchema.safeParse(request.query.month);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const context = await buildAiContext(request.userId, parsed.data);
    sendJson(response, 200, { context });
  }),
);

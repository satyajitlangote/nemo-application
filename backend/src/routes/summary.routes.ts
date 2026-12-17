import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { getMonthSummary } from "../services/summary.service.js";
import { monthParamSchema } from "../validation/summary.schema.js";

// Month-scoped reads for the dashboard. Mounted at /api, so the path is /summary.
export const summaryRouter = Router();

summaryRouter.get(
  "/summary",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = monthParamSchema.safeParse(request.query.month);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    sendJson(response, 200, await getMonthSummary(request.userId, parsed.data));
  }),
);

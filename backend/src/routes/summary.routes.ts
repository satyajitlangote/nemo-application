import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { getMonthSummary, listBudgets } from "../services/summary.service.js";
import { monthParamSchema } from "../validation/summary.schema.js";

// Month-scoped reads for the dashboard and the budgets tab. Mounted at /api,
// so the paths here are /summary and /budgets.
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

summaryRouter.get(
  "/budgets",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = monthParamSchema.safeParse(request.query.month);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    sendJson(response, 200, await listBudgets(request.userId, parsed.data));
  }),
);

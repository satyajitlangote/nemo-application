import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { getInsights } from "../services/insights.service.js";
import { getMonthSummary } from "../services/summary.service.js";
import { getStatistics } from "../services/statistics.service.js";
import { monthParamSchema } from "../validation/summary.schema.js";

// Month-scoped reads for the dashboard. Mounted at /api, so the paths are
// /summary, /insights and /statistics. The user id comes only from the JWT.
export const summaryRouter = Router();

/** Wires one month-scoped service read into a GET route; 422 on a bad month. */
function monthScoped(read: (userId: string, month: string) => Promise<unknown>) {
  return handleRoute(async (request, response) => {
    const parsed = monthParamSchema.safeParse(request.query.month);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    sendJson(response, 200, await read(request.userId, parsed.data));
  });
}

summaryRouter.get("/summary", requireAuth, monthScoped(getMonthSummary));
summaryRouter.get("/insights", requireAuth, monthScoped(getInsights));
summaryRouter.get("/statistics", requireAuth, monthScoped(getStatistics));

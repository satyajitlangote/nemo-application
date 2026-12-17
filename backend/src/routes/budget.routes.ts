import { Router } from "express";
import type { Response } from "express";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import {
  createBudget,
  deleteBudget,
  updateBudget,
} from "../services/budget.service.js";
import { listBudgets } from "../services/summary.service.js";
import { createBudgetSchema, updateBudgetSchema } from "../validation/budget.schema.js";
import { monthParamSchema } from "../validation/summary.schema.js";

// Budgets are per category per month; the user id comes only from the JWT.
export const budgetsRouter = Router();

/** Maps a failed write onto the statuses the app checks for. */
function sendWriteError(response: Response, reason: "conflict" | "not_found"): void {
  if (reason === "conflict") {
    sendError(response, 409, "That category already has a budget for this month.");
    return;
  }
  sendError(response, 404, "Budget not found.");
}

budgetsRouter.get(
  "/",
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

budgetsRouter.post(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = createBudgetSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const result = await createBudget(request.userId, parsed.data);
    if (result.ok) {
      sendJson(response, 201, { budget: result.budget });
      return;
    }
    sendWriteError(response, result.reason);
  }),
);

budgetsRouter.put(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = updateBudgetSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const result = await updateBudget(request.userId, request.params.id ?? "", parsed.data);
    if (result.ok) {
      sendJson(response, 200, { budget: result.budget });
      return;
    }
    sendWriteError(response, result.reason);
  }),
);

budgetsRouter.delete(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const removed = await deleteBudget(request.userId, request.params.id ?? "");
    if (!removed) {
      sendError(response, 404, "Budget not found.");
      return;
    }
    sendJson(response, 200, { ok: true });
  }),
);

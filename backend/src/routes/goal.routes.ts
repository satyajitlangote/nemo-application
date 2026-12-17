import { Router } from "express";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import {
  addContribution,
  createGoal,
  deleteContribution,
  deleteGoal,
  getGoal,
  listGoals,
  updateGoal,
} from "../services/goal.service.js";
import {
  createContributionSchema,
  createGoalSchema,
  updateGoalSchema,
} from "../validation/goal.schema.js";

// Savings goals and their contributions; the user id comes only from the JWT.
export const goalsRouter = Router();

goalsRouter.get(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    sendJson(response, 200, { goals: await listGoals(request.userId) });
  }),
);

goalsRouter.get(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const goal = await getGoal(request.userId, request.params.id ?? "");
    if (!goal) {
      sendError(response, 404, "Goal not found.");
      return;
    }
    sendJson(response, 200, { goal });
  }),
);

goalsRouter.post(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = createGoalSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    sendJson(response, 201, { goal: await createGoal(request.userId, parsed.data) });
  }),
);

goalsRouter.put(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = updateGoalSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const goal = await updateGoal(request.userId, request.params.id ?? "", parsed.data);
    if (!goal) {
      sendError(response, 404, "Goal not found.");
      return;
    }
    sendJson(response, 200, { goal });
  }),
);

goalsRouter.delete(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const removed = await deleteGoal(request.userId, request.params.id ?? "");
    if (!removed) {
      sendError(response, 404, "Goal not found.");
      return;
    }
    sendJson(response, 200, { ok: true });
  }),
);

goalsRouter.post(
  "/:id/contributions",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = createContributionSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const goal = await addContribution(request.userId, request.params.id ?? "", parsed.data);
    if (!goal) {
      sendError(response, 404, "Goal not found.");
      return;
    }
    sendJson(response, 201, { goal });
  }),
);

goalsRouter.delete(
  "/contributions/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const removed = await deleteContribution(request.userId, request.params.id ?? "");
    if (!removed) {
      sendError(response, 404, "Contribution not found.");
      return;
    }
    sendJson(response, 200, { ok: true });
  }),
);

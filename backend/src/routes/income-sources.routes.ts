import { Router } from "express";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import {
  createIncomeSource,
  deleteIncomeSource,
  listIncomeSources,
  updateIncomeSource,
} from "../services/income-source.service.js";
import { createIncomeSourceSchema, updateIncomeSourceSchema } from "../validation/income-source.schema.js";

// The user id always comes from the verified JWT, never from the body, so
// one account cannot read or write another's income sources.
export const incomeSourcesRouter = Router();

incomeSourcesRouter.get(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const incomeSources = await listIncomeSources(request.userId);
    sendJson(response, 200, { incomeSources });
  }),
);

incomeSourcesRouter.post(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = createIncomeSourceSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const incomeSource = await createIncomeSource(request.userId, parsed.data);
    sendJson(response, 201, { incomeSource });
  }),
);

incomeSourcesRouter.put(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = updateIncomeSourceSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const incomeSource = await updateIncomeSource(request.userId, request.params.id ?? "", parsed.data);
    if (!incomeSource) {
      sendError(response, 404, "Income source not found.");
      return;
    }
    sendJson(response, 200, { incomeSource });
  }),
);

incomeSourcesRouter.delete(
  "/:id",
  requireAuth,
  handleRoute(async (request, response) => {
    const removed = await deleteIncomeSource(request.userId, request.params.id ?? "");
    if (!removed) {
      sendError(response, 404, "Income source not found.");
      return;
    }
    sendJson(response, 200, { ok: true });
  }),
);

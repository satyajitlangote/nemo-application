import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { getFinancialProfile, updateFinancialProfile } from "../services/profile.service.js";
import { updateFinancialSchema } from "../validation/profile.schema.js";

// The profile's money view: read the monthly estimates, or patch them.
export const profileRouter = Router();

profileRouter.get(
  "/financial",
  requireAuth,
  handleRoute(async (request, response) => {
    sendJson(response, 200, { profile: await getFinancialProfile(request.userId) });
  }),
);

profileRouter.patch(
  "/financial",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = updateFinancialSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const profile = await updateFinancialProfile(request.userId, parsed.data);
    sendJson(response, 200, { profile });
  }),
);

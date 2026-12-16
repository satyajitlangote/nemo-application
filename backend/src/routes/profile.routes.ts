import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { getProfile, updateProfile } from "../services/profile.service.js";
import { profileSchema } from "../validation/profile.schema.js";

// Every route below reads the user from the verified JWT, never from the
// request body or query string.
export const profileRouter = Router();

profileRouter.get(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const profile = await getProfile(request.userId);
    sendJson(response, 200, { profile });
  }),
);

profileRouter.put(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = profileSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }

    const profile = await updateProfile(request.userId, parsed.data);
    sendJson(response, 200, { profile });
  }),
);

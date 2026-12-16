import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import { getPublicUser, loginUser, registerUser } from "../services/auth.service.js";
import { loginSchema, registerSchema } from "../validation/auth.schema.js";

export const authRouter = Router();

authRouter.post(
  "/register",
  handleRoute(async (request, response) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }

    const result = await registerUser(parsed.data);
    sendJson(response, 201, result);
  }),
);

authRouter.post(
  "/login",
  handleRoute(async (request, response) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }

    const result = await loginUser(parsed.data);
    sendJson(response, 200, result);
  }),
);

authRouter.get(
  "/me",
  requireAuth,
  handleRoute(async (request, response) => {
    const user = await getPublicUser(request.userId);
    sendJson(response, 200, { user });
  }),
);

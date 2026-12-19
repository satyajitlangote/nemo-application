import { Router } from "express";
import { handleRoute, sendJson, sendValidationError } from "../lib/http.js";
import { requireAuth } from "../middleware/require-auth.js";
import {
  changePassword,
  deleteAccount,
  getPublicUser,
  loginUser,
  registerUser,
  updateProfile,
} from "../services/auth.service.js";
import {
  changePasswordSchema,
  deleteAccountSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../validation/auth.schema.js";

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

authRouter.patch(
  "/me",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = updateProfileSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const user = await updateProfile(request.userId, parsed.data);
    sendJson(response, 200, { user });
  }),
);

authRouter.post(
  "/password",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = changePasswordSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    await changePassword(request.userId, parsed.data);
    sendJson(response, 200, { changed: true });
  }),
);

authRouter.delete(
  "/account",
  requireAuth,
  handleRoute(async (request, response) => {
    const parsed = deleteAccountSchema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    await deleteAccount(request.userId, parsed.data);
    sendJson(response, 200, { deleted: true });
  }),
);

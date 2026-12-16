import type { NextFunction, Request, Response } from "express";
import { sendError } from "../lib/http.js";
import { readTokenUserId } from "../lib/token.js";

declare module "express-serve-static-core" {
  interface Request {
    userId: string;
  }
}

/** Reads "Authorization: Bearer <token>" and stops the request when it is bad. */
export function requireAuth(request: Request, response: Response, next: NextFunction): void {
  const header = request.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    sendError(response, 401, "Sign in to continue.");
    return;
  }

  const userId = readTokenUserId(header.slice(7));
  if (!userId) {
    sendError(response, 401, "Your session expired. Sign in again.");
    return;
  }

  request.userId = userId;
  next();
}

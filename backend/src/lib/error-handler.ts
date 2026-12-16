import type { Response } from "express";
import { sendError } from "./http.js";
import { HttpError } from "./http-error.js";

/** Express error handler: typed errors keep their status, everything else is 500. */
export function sendUnknownError(response: Response, error: unknown): void {
  if (error instanceof HttpError) {
    sendError(response, error.status, error.message);
    return;
  }

  console.error(error);
  sendError(response, 500, "Something went wrong. Try again.");
}

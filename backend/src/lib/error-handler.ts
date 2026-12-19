import type { Response } from "express";
import { sendError } from "./http.js";
import { HttpError } from "./http-error.js";

/** The JSON body parser reports unreadable bodies as a 400 SyntaxError. */
function isBodyParseError(error: unknown): boolean {
  return (
    error instanceof SyntaxError &&
    "status" in error &&
    (error as { status?: unknown }).status === 400
  );
}

/** Express error handler: typed errors keep their status, everything else is 500. */
export function sendUnknownError(response: Response, error: unknown): void {
  if (error instanceof HttpError) {
    sendError(response, error.status, error.message);
    return;
  }

  if (isBodyParseError(error)) {
    sendError(response, 400, "That request body isn't valid JSON.");
    return;
  }

  console.error(error);
  sendError(response, 500, "Something went wrong. Try again.");
}

import type { NextFunction, Request, Response } from "express";
import type { ZodError } from "zod";

type AsyncHandler = (request: Request, response: Response) => Promise<void>;

/** Wraps a handler so an async error reaches Express instead of hanging. */
export function handleRoute(handler: AsyncHandler) {
  return (request: Request, response: Response, next: NextFunction) => {
    handler(request, response).catch(next);
  };
}

export function sendError(response: Response, status: number, message: string): void {
  response.status(status).json({ error: message });
}

/** Sends the first Zod problem as a 422 the app can show on a field. */
export function sendValidationError(response: Response, error: ZodError): void {
  sendError(response, 422, error.issues[0]?.message ?? "Check your details.");
}

export function sendJson(response: Response, status: number, body: unknown): void {
  response.status(status).json(body);
}

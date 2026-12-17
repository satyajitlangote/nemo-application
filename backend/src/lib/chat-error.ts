import { HttpError } from "./http-error.js";

// Every chat message the API shows verbatim, in one place.
export const CHAT_MESSAGES = {
  aiNotConfigured: "AI chat isn't set up on this server yet.",
  aiUnavailable: "Nemo couldn't answer right now. Try again in a moment.",
  conversationNotFound: "That conversation isn't here anymore.",
} as const;

/**
 * A chat problem with its status already decided: 503 when the model failed
 * or is not configured, 404 when the conversation is not the caller's.
 */
export class ChatError extends HttpError {
  constructor(message: string, status: number) {
    super(message, status);
    this.name = "ChatError";
  }
}

import { Router, type Request, type Response } from "express";
import multer from "multer";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { HttpError } from "../lib/http-error.js";
import { VOICE_MAX_AUDIO_BYTES, VOICE_MESSAGES } from "../lib/voice-messages.js";
import { requireAuth } from "../middleware/require-auth.js";
import { answerVoiceQuestion } from "../services/voice-gemini.service.js";
import { voiceQuestionSchema, type VoiceOption } from "../validation/voice.schema.js";

// One recording in, one validated answer out; the bytes live only in memory.
export const voiceRouter = Router();

const receiveAudio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: VOICE_MAX_AUDIO_BYTES },
}).single("audio");

/** Maps multer's own errors onto messages the user can act on. */
function toUploadError(error: unknown): Error {
  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return new HttpError(VOICE_MESSAGES.tooLong, 413);
  }
  if (error instanceof multer.MulterError) return new HttpError(VOICE_MESSAGES.uploadFailed, 422);
  return error instanceof Error ? error : new Error("Upload failed.");
}

function receiveFile(request: Request, response: Response): Promise<void> {
  return new Promise((resolve, reject) => {
    receiveAudio(request, response, (error: unknown) => {
      if (error) reject(toUploadError(error));
      else resolve();
    });
  });
}

/** options travels as a JSON string; anything unreadable falls back to none. */
function parseOptions(raw: unknown): VoiceOption[] | undefined {
  if (typeof raw !== "string" || raw === "") return undefined;
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function questionFrom(body: unknown): unknown {
  const fields = body as Record<string, unknown>;
  return { ...fields, options: parseOptions(fields.options) };
}

function audioMimeOf(raw: unknown): string {
  if (typeof raw === "string" && raw.startsWith("audio/")) return raw;
  return "audio/mp4";
}

voiceRouter.post(
  "/",
  requireAuth,
  handleRoute(async (request, response) => {
    await receiveFile(request, response);
    const file = request.file;
    if (!file) {
      sendError(response, 422, VOICE_MESSAGES.uploadFailed);
      return;
    }
    const parsed = voiceQuestionSchema.safeParse(questionFrom(request.body));
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    const mime = audioMimeOf(request.body.mime);
    const answer = await answerVoiceQuestion(parsed.data, file.buffer, mime);
    sendJson(response, 200, answer);
  }),
);

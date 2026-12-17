import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { Router, type Request, type Response } from "express";
import multer from "multer";
import type { ZodError } from "zod";
import { handleRoute, sendError, sendJson, sendValidationError } from "../lib/http.js";
import { HttpError } from "../lib/http-error.js";
import { STATEMENT_MESSAGES } from "../lib/statement-error.js";
import { requireAuth } from "../middleware/require-auth.js";
import { confirmStatement, summarizeStatement } from "../services/statement-review.service.js";
import { inspectStatement, parseStatement } from "../services/statement.service.js";
import {
  confirmRequestSchema,
  summaryRequestSchema,
  type StatementRowInput,
} from "../validation/statement.schema.js";

// PDF upload, then review. The file lives in a temp folder only for the
// seconds between the upload and the answer; every path deletes it again.
export const statementRouter = Router();

const MAX_PDF_BYTES = 10 * 1024 * 1024;
const UPLOAD_DIR = path.join(os.tmpdir(), "nemo-statements");

const receiveSingleFile = multer({
  storage: multer.diskStorage({
    destination: (_request, _file, callback) => {
      fs.mkdir(UPLOAD_DIR, { recursive: true })
        .then(() => callback(null, UPLOAD_DIR))
        .catch((error: unknown) => callback(asError(error), UPLOAD_DIR));
    },
    filename: (_request, _file, callback) => callback(null, `${randomUUID()}.pdf`),
  }),
  limits: { fileSize: MAX_PDF_BYTES },
}).single("file");

function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error("Upload failed.");
}

/** Maps multer's own errors onto messages the user can act on. */
function toUploadError(error: unknown): Error {
  if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
    return new HttpError(STATEMENT_MESSAGES.tooLarge, 413);
  }
  if (error instanceof multer.MulterError) return new HttpError(STATEMENT_MESSAGES.wrongField, 422);
  return asError(error);
}

function receiveFile(request: Request, response: Response): Promise<void> {
  return new Promise((resolve, reject) => {
    receiveSingleFile(request, response, (error: unknown) => {
      if (error) reject(toUploadError(error));
      else resolve();
    });
  });
}

/** Runs the pipeline on the uploaded bytes, then always deletes the file. */
async function withUploadedPdf(
  request: Request,
  response: Response,
  run: (buffer: Buffer) => Promise<unknown>,
): Promise<void> {
  const file = request.file;
  if (!file) {
    sendError(response, 422, STATEMENT_MESSAGES.noFile);
    return;
  }
  try {
    const buffer = await fs.readFile(file.path);
    sendJson(response, 200, await run(buffer));
  } finally {
    await fs.rm(file.path, { force: true });
  }
}

type RowsSchema = {
  safeParse(
    body: unknown,
  ): { success: true; data: { rows: StatementRowInput[] } } | { success: false; error: ZodError };
};

/** Validates the { rows } body, then runs the service as the signed-in user. */
function rowsScoped(
  schema: RowsSchema,
  run: (userId: string, rows: StatementRowInput[]) => Promise<unknown>,
) {
  return handleRoute(async (request, response) => {
    const parsed = schema.safeParse(request.body);
    if (!parsed.success) {
      sendValidationError(response, parsed.error);
      return;
    }
    sendJson(response, 200, await run(request.userId, parsed.data.rows));
  });
}

statementRouter.post(
  "/inspect",
  requireAuth,
  handleRoute(async (request, response) => {
    await receiveFile(request, response);
    await withUploadedPdf(request, response, inspectStatement);
  }),
);

statementRouter.post(
  "/parse",
  requireAuth,
  handleRoute(async (request, response) => {
    await receiveFile(request, response);
    await withUploadedPdf(request, response, (buffer) => parseStatement(request.userId, buffer));
  }),
);

statementRouter.post("/summary", requireAuth, rowsScoped(summaryRequestSchema, summarizeStatement));
statementRouter.post("/confirm", requireAuth, rowsScoped(confirmRequestSchema, confirmStatement));

import { StatementError, STATEMENT_MESSAGES } from "../lib/statement-error.js";
import { flagDuplicates } from "./duplicate.service.js";
import { extractStatementRows, type GeminiExtraction } from "./gemini.service.js";
import {
  extractPdfText,
  inspectPdf,
  looksLikeStatement,
  type PdfInspection,
} from "./pdf.service.js";
import { normalizeGeminiRows, type NormalizedRow } from "./statement-rows.service.js";

export type StatementRowDto = NormalizedRow & { id: string; likelyDuplicate: boolean };
export type ParseResult = { rows: StatementRowDto[]; droppedCount: number };

/** Page count for the preview card, before any AI is involved. */
export async function inspectStatement(buffer: Buffer): Promise<PdfInspection> {
  return inspectPdf(buffer);
}

/** Reads the PDF and fails with the right words before Gemini is called. */
async function readStatementText(buffer: Buffer): Promise<string> {
  const text = (await extractPdfText(buffer)).trim();
  if (text.length === 0) throw new StatementError(STATEMENT_MESSAGES.scanned);
  if (!looksLikeStatement(text)) throw new StatementError(STATEMENT_MESSAGES.notAStatement);
  return text;
}

async function extractRows(text: string): Promise<GeminiExtraction> {
  const extraction = await extractStatementRows(text);
  if (extraction.rows.length === 0 && extraction.droppedCount === 0) {
    throw new StatementError(STATEMENT_MESSAGES.noTransactions);
  }
  return extraction;
}

/**
 * The whole pipeline: PDF text to Gemini to checked, flagged rows. The raw
 * file itself never leaves the route that received it - only this text does.
 */
export async function parseStatement(userId: string, buffer: Buffer): Promise<ParseResult> {
  const text = await readStatementText(buffer);
  const extraction = await extractRows(text);
  const normalized = normalizeGeminiRows(extraction.rows);
  if (normalized.rows.length === 0) throw new StatementError(STATEMENT_MESSAGES.unreadableRows);
  const flags = await flagDuplicates(userId, normalized.rows);
  return {
    rows: normalized.rows.map((row, index) => ({
      ...row,
      id: `row-${index + 1}`,
      likelyDuplicate: flags[index] ?? false,
    })),
    droppedCount: extraction.droppedCount + normalized.droppedCount,
  };
}

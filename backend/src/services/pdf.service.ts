import { extractText, getDocumentProxy } from "unpdf";
import type { PDFDocumentProxy } from "unpdf/pdfjs";
import { StatementError, STATEMENT_MESSAGES } from "../lib/statement-error.js";

const PDF_MAGIC = "%PDF-";
const MAGIC_SCAN_BYTES = 1024;
const DATE_PATTERN = /\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b/g;
const AMOUNT_PATTERN =
  /(?:₹|Rs\.?)\s*\d[\d,]*(?:\.\d+)?|\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b|\b\d+\.\d{2}\b/g;
const MIN_DATE_HITS = 2;
const MIN_AMOUNT_HITS = 2;
const HEURISTIC_SAMPLE_CHARS = 30_000;

export type PdfInspection = { pageCount: number };

/** Rejects anything whose header is not a PDF, before pdf.js ever sees it. */
function requirePdfMagic(buffer: Buffer): void {
  const header = buffer.subarray(0, MAGIC_SCAN_BYTES).toString("latin1");
  if (!header.includes(PDF_MAGIC)) throw new StatementError(STATEMENT_MESSAGES.notAPdf);
}

/** A locked PDF reads as PasswordException; anything else here is damage. */
export function toStatementError(error: unknown): StatementError {
  const isPassword =
    error instanceof Error &&
    (error.name === "PasswordException" || /password/i.test(error.message));
  if (isPassword) return new StatementError(STATEMENT_MESSAGES.passwordProtected);
  return new StatementError(STATEMENT_MESSAGES.corrupt);
}

async function openPdf(buffer: Buffer): Promise<PDFDocumentProxy> {
  try {
    return await getDocumentProxy(new Uint8Array(buffer));
  } catch (error) {
    throw toStatementError(error);
  }
}

/** Page count for the preview card; fails early on locked or damaged files. */
export async function inspectPdf(buffer: Buffer): Promise<PdfInspection> {
  requirePdfMagic(buffer);
  const pdf = await openPdf(buffer);
  try {
    return { pageCount: pdf.numPages };
  } finally {
    await pdf.cleanup();
  }
}

/** All selectable text in the file; an empty string means a scanned PDF. */
export async function extractPdfText(buffer: Buffer): Promise<string> {
  requirePdfMagic(buffer);
  const pdf = await openPdf(buffer);
  try {
    const { text } = await extractText(pdf, { mergePages: true });
    return text;
  } finally {
    await pdf.cleanup();
  }
}

function countMatches(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0;
}

/**
 * A statement lists dated money movements: at least two dates and two
 * amounts in the sample. A poem, a contract or an image export has neither.
 */
export function looksLikeStatement(text: string): boolean {
  const sample = text.slice(0, HEURISTIC_SAMPLE_CHARS);
  return (
    countMatches(sample, DATE_PATTERN) >= MIN_DATE_HITS &&
    countMatches(sample, AMOUNT_PATTERN) >= MIN_AMOUNT_HITS
  );
}

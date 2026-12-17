import { apiRequest } from "./api";

// Bank-statement import. The server reads the PDF and owns every figure;
// this file only carries the file up and the reviewed rows back and forth.

export type StatementFile = { uri: string; name: string; size: number };

export type StatementInspection = { pageCount: number };

export type StatementRow = {
  id: string;
  date: string;
  description: string;
  amountPaise: number;
  type: "EXPENSE" | "INCOME";
  category: string;
  likelyDuplicate: boolean;
};

export type StatementParseResult = { rows: StatementRow[]; droppedCount: number };

export type RowTotals = {
  count: number;
  incomePaise: number;
  expensePaise: number;
  duplicateCount: number;
};

export type StatementSummary = { duplicates: boolean[]; totals: RowTotals };

/** A reviewed row exactly as the save endpoints accept it: rupees, never paise. */
export type StatementRowDraft = {
  date: string;
  description: string;
  amount: number;
  type: "EXPENSE" | "INCOME";
  category: string;
};

/** One row as the review screen holds it: the amount stays text while edited. */
export type ReviewRow = {
  id: string;
  date: string;
  description: string;
  amountText: string;
  type: "EXPENSE" | "INCOME";
  category: string;
};

function paiseToAmountText(paise: number): string {
  return (paise / 100).toFixed(2);
}

export function toReviewRow(row: StatementRow): ReviewRow {
  return {
    id: row.id,
    date: row.date,
    description: row.description,
    amountText: paiseToAmountText(row.amountPaise),
    type: row.type,
    category: row.category,
  };
}

/** The edited row as the server takes it; the server re-checks every field. */
export function toDraft(row: ReviewRow): StatementRowDraft {
  return {
    date: row.date.trim(),
    description: row.description.trim(),
    amount: Number(row.amountText),
    type: row.type,
    category: row.category,
  };
}

export const DATE_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const AMOUNT_PATTERN = /^\d+(\.\d{1,2})?$/;

/** A row is only worth summarising or saving once its fields are complete. */
export function rowIsSendable(row: ReviewRow): boolean {
  return (
    DATE_PATTERN.test(row.date.trim()) &&
    AMOUNT_PATTERN.test(row.amountText.trim()) &&
    row.description.trim().length > 0 &&
    row.category.trim().length > 0
  );
}

function uploadBody(file: StatementFile): FormData {
  const form = new FormData();
  // React Native's runtime FormData takes { uri, name, type } for a file part;
  // the DOM typing on the global only knows string | Blob, so it is cast once.
  const part = { uri: file.uri, name: file.name, type: "application/pdf" };
  form.append("file", part as unknown as Blob);
  return form;
}

/** Cheap PDF sanity check: pages, before any parsing work is asked for. */
export async function inspectStatement(file: StatementFile): Promise<StatementInspection> {
  return apiRequest("/api/statements/inspect", { method: "POST", formData: uploadBody(file) });
}

/** Gemini turns the PDF into reviewable rows; nothing is saved yet. */
export async function parseStatement(file: StatementFile): Promise<StatementParseResult> {
  return apiRequest("/api/statements/parse", { method: "POST", formData: uploadBody(file) });
}

/** Server recomputes totals and duplicate flags after every edit. */
export async function summarizeStatement(rows: StatementRowDraft[]): Promise<StatementSummary> {
  return apiRequest("/api/statements/summary", { method: "POST", body: { rows } });
}

/** The only call that writes the reviewed rows into the ledger. */
export async function confirmStatement(rows: StatementRowDraft[]): Promise<{ created: number }> {
  return apiRequest("/api/statements/confirm", { method: "POST", body: { rows } });
}

import type { GeminiRow } from "../validation/statement.schema.js";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  type TransactionType,
} from "../validation/transaction.schema.js";
import { rupeesToPaise } from "./money.service.js";

const MAX_DESCRIPTION_CHARS = 120;
const OTHER_CATEGORY = "Other";

/** One reviewed row: ISO date, whole paise, a category that fits the type. */
export type NormalizedRow = {
  date: string;
  description: string;
  amountPaise: number;
  type: TransactionType;
  category: string;
};

function toIso(year: string, month: string, day: string): string | null {
  const monthNumber = Number(month);
  const dayNumber = Number(day);
  if (monthNumber < 1 || monthNumber > 12 || dayNumber < 1 || dayNumber > 31) return null;
  const candidate = `${year}-${String(monthNumber).padStart(2, "0")}-${String(dayNumber).padStart(2, "0")}`;
  const parsed = new Date(`${candidate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === candidate ? candidate : null;
}

/**
 * Accepts YYYY-MM-DD and day-first DD/MM/YYYY (with a month-first retry for
 * impossible days like 12/25/2026). Anything unparseable is not a date.
 */
function normalizeDate(value: string): string | null {
  const datePart = value.trim().split(/[T\s]/)[0] ?? "";
  const iso = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(datePart);
  if (iso) {
    const [, year, month, day] = iso;
    if (year && month && day) return toIso(year, month, day);
  }
  const dayFirst = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(datePart);
  if (!dayFirst) return null;
  const [, first, second, year] = dayFirst;
  if (!first || !second || !year) return null;
  return toIso(year, second, first) ?? toIso(year, first, second);
}

function normalizeType(value: string): TransactionType | null {
  const key = value.trim().toUpperCase();
  if (key === "DEBIT" || key === "DR" || key === "EXPENSE" || key === "WITHDRAWAL") {
    return "EXPENSE";
  }
  if (key === "CREDIT" || key === "CR" || key === "INCOME" || key === "DEPOSIT") {
    return "INCOME";
  }
  return null;
}

/** Exact match against the fixed list, else "Other" - a category is never invented. */
function normalizeCategory(value: string, type: TransactionType): string {
  const wanted = value.trim().toLowerCase();
  const options = type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  return options.find((option) => option.toLowerCase() === wanted) ?? OTHER_CATEGORY;
}

/** Null means the row is unusable (bad date, unknown direction, zero money). */
export function normalizeGeminiRow(row: GeminiRow): NormalizedRow | null {
  const date = normalizeDate(row.date);
  const type = normalizeType(row.type);
  if (!date || !type) return null;
  const amountPaise = rupeesToPaise(Math.abs(row.amount));
  if (amountPaise <= 0) return null;
  return {
    date,
    description: row.description.trim().slice(0, MAX_DESCRIPTION_CHARS),
    amountPaise,
    type,
    category: normalizeCategory(row.category, type),
  };
}

export function normalizeGeminiRows(rows: GeminiRow[]): {
  rows: NormalizedRow[];
  droppedCount: number;
} {
  const normalized: NormalizedRow[] = [];
  let droppedCount = 0;
  for (const row of rows) {
    const item = normalizeGeminiRow(row);
    if (item) normalized.push(item);
    else droppedCount += 1;
  }
  return { rows: normalized, droppedCount };
}

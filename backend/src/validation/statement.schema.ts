import { z } from "zod";
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  descriptionField,
  isoDate,
  moneyRupees,
  type TransactionType,
} from "./transaction.schema.js";

// One row as Gemini reports it: dates and types arrive loose and are only
// normalised after this check, but an amount must be a number or the row is
// dropped - an amount is a figure, and a figure is never guessed.
const coercedAmount = z.preprocess((value) => {
  if (typeof value !== "string") return value;
  const digits = value.replace(/[^\d.-]/g, "");
  return digits === "" ? Number.NaN : Number(digits);
}, z.number().finite());

const looseString = z.preprocess((value) => {
  if (typeof value === "string") return value.trim();
  if (value === null || value === undefined) return "";
  return String(value);
}, z.string());

export const geminiRowSchema = z.object({
  date: looseString,
  description: looseString,
  amount: coercedAmount,
  type: looseString,
  category: looseString,
});

function categoryMatches(type: TransactionType, category: string): boolean {
  const options = type === "EXPENSE" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  return (options as readonly string[]).includes(category);
}

// A row as the review screen sends it back: strict, because the user has
// seen it. Category must fit the type, so an expense can never be saved
// with a salary category or the other way round.
export const statementRowSchema = z
  .object({
    date: isoDate,
    description: descriptionField,
    amount: moneyRupees,
    type: z.enum(["EXPENSE", "INCOME"], {
      errorMap: () => ({ message: "Unknown transaction type." }),
    }),
    category: z.string().trim().min(1, "Pick a category"),
  })
  .refine((row) => categoryMatches(row.type, row.category), {
    message: "Pick a category that matches the direction of the money.",
  });

export const summaryRequestSchema = z.object({
  rows: z.array(statementRowSchema).max(500, "That statement has too many rows."),
});

export const confirmRequestSchema = z.object({
  rows: z
    .array(statementRowSchema)
    .min(1, "Nothing to save.")
    .max(500, "That statement has too many rows."),
});

export type GeminiRow = z.infer<typeof geminiRowSchema>;
export type StatementRowInput = z.infer<typeof statementRowSchema>;

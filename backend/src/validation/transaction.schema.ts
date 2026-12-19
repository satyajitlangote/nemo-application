import { z } from "zod";
import { MAX_MONEY_RUPEES } from "../services/money.service.js";

// The fixed expense categories, matching the app's list one-to-one. The
// server never trusts a category name the client made up.
export const EXPENSE_CATEGORIES = [
  "Housing",
  "Groceries",
  "Transportation",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Subscriptions",
  "Healthcare",
  "Debt Repayment",
  "Other",
] as const;

export const INCOME_CATEGORIES = ["Salary", "Freelance", "Business", "Investments", "Other"] as const;

export type TransactionType = "EXPENSE" | "INCOME";

// Dates travel as YYYY-MM-DD. The check is a real calendar check, so
// "2026-02-30" is rejected rather than silently rolled over.
export const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-16")
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  }, "That date does not exist");

// Money arrives in rupees; only money.service turns it into paise, and its
// MAX_MONEY_RUPEES keeps whole paise inside the signed 32-bit column.
export const moneyRupees = z
  .number({ required_error: "Enter an amount", invalid_type_error: "Enter an amount" })
  .positive("Enter an amount greater than zero")
  .max(MAX_MONEY_RUPEES, "That looks too large");

export const descriptionField = z
  .string()
  .trim()
  .max(120, "Keep the description under 120 characters");

const expenseCategory = z.enum(EXPENSE_CATEGORIES, {
  errorMap: () => ({ message: "Pick a category from the list." }),
});

// Expenses are what this API creates; income rows arrive with statement
// imports later, so a create never takes a type or an income category.
export const createTransactionSchema = z.object({
  amount: moneyRupees,
  category: expenseCategory,
  date: isoDate,
  description: descriptionField.optional(),
});

/** Every field optional so a form can send only what it changed. */
export const updateTransactionSchema = z.object({
  amount: moneyRupees.optional(),
  category: expenseCategory.optional(),
  date: isoDate.optional(),
  description: descriptionField.optional(),
});

// A blank query param means "no filter" / "use the default", never an
// empty-string match. Defaults live in the preprocess so "?page=" works too.
function blankToUndefined(value: unknown): unknown {
  return value === "" || value === undefined ? undefined : value;
}

function intParam(fallback: number, max?: number) {
  const number = z.coerce.number().int().min(1);
  return z.preprocess(
    (value) => (value === "" || value === undefined ? fallback : value),
    max ? number.max(max) : number,
  );
}

export const listQuerySchema = z.object({
  type: z.preprocess(
    blankToUndefined,
    z.enum(["EXPENSE", "INCOME"], { errorMap: () => ({ message: "Unknown transaction type." }) }).optional(),
  ),
  category: z.preprocess(
    blankToUndefined,
    z.enum([...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES], {
      errorMap: () => ({ message: "Unknown category." }),
    }).optional(),
  ),
  from: z.preprocess(blankToUndefined, isoDate.optional()),
  to: z.preprocess(blankToUndefined, isoDate.optional()),
  q: z.preprocess(
    blankToUndefined,
    z.string().trim().min(1).max(80, "Keep the search under 80 characters").optional(),
  ),
  page: intParam(1),
  pageSize: intParam(20, 100),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;

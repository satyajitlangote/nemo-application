import { z } from "zod";
import { EXPENSE_CATEGORIES } from "./transaction.schema.js";
import { MAX_MONEY_RUPEES } from "../services/money.service.js";

// Budgets exist only for the fixed expense categories, and a zero limit is
// legal: it means "spend nothing in this category this month".

const budgetCategory = z.enum(EXPENSE_CATEGORIES, {
  errorMap: () => ({ message: "Pick a category from the list." }),
});

const limitRupees = z
  .number({ required_error: "Enter a limit", invalid_type_error: "Enter a limit" })
  .min(0, "Enter zero or more")
  .max(MAX_MONEY_RUPEES, "That looks too large");

const monthField = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use a month like 2026-12");

export const createBudgetSchema = z.object({
  category: budgetCategory,
  limit: limitRupees,
  /** Absent means the current month, decided per request. */
  month: monthField.optional(),
});

/** Every field optional so a form can send only what it changed. */
export const updateBudgetSchema = z.object({
  category: budgetCategory.optional(),
  limit: limitRupees.optional(),
  month: monthField.optional(),
});

export type CreateBudgetInput = z.infer<typeof createBudgetSchema>;
export type UpdateBudgetInput = z.infer<typeof updateBudgetSchema>;

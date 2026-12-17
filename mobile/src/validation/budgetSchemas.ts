import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../constants/categories";

// The server owns money conversion; this only gives immediate feedback
// while typing. The limit stays a string in the form, and "0" is valid:
// a zero budget means "spend nothing here this month".

export const budgetSchema = z.object({
  category: z.enum(EXPENSE_CATEGORIES, { message: "Pick a category" }),
  limit: z
    .string()
    .min(1, "Enter a limit")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a number like 10000 or 10000.50"),
});

export type BudgetFormValues = z.infer<typeof budgetSchema>;

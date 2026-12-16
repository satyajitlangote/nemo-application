import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../constants/categories";

export const addExpenseSchema = z.object({
  amount: z
    .string()
    .min(1, "Enter an amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a number like 1250 or 1250.50"),
  description: z
    .string()
    .trim()
    .max(120, "Keep the description under 120 characters"),
  category: z.enum(EXPENSE_CATEGORIES),
});

export type AddExpenseFormValues = z.infer<typeof addExpenseSchema>;

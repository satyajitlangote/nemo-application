import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../constants/categories";

// The server owns money conversion; this only gives immediate feedback
// while typing. Money stays a string in the form, like onboarding.

const amountField = z
  .string()
  .min(1, "Enter an amount")
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a number like 1250 or 1250.50");

function isRealDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export const addExpenseSchema = z.object({
  amount: amountField,
  description: z
    .string()
    .trim()
    .max(120, "Keep the description under 120 characters"),
  category: z.enum(EXPENSE_CATEGORIES),
  date: z
    .string()
    .min(1, "Enter a date")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-12-16")
    .refine(isRealDate, { message: "That date does not exist" }),
});

export type AddExpenseFormValues = z.infer<typeof addExpenseSchema>;

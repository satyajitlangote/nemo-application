import { z } from "zod";

// The server owns money conversion; this only gives immediate feedback
// while typing. Amounts stay strings in the form. A blank optional month
// or plan means "not set" - the screen turns that into null, never zero.

const amountField = z
  .string()
  .min(1, "Enter an amount")
  .regex(/^\d+(\.\d{1,2})?$/, "Enter a number like 50000 or 50000.50");

const monthField = z
  .string()
  .refine((value) => value === "" || /^\d{4}-(0[1-9]|1[0-2])$/.test(value), {
    message: "Use a month like 2027-06",
  });

export const goalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name the goal")
    .max(60, "Keep it under 60 characters"),
  target: amountField,
  /** Blank means no deadline. */
  targetMonth: monthField,
  /** Blank means no monthly plan. */
  monthly: monthField,
});

export type GoalFormValues = z.infer<typeof goalSchema>;

export const contributionSchema = z.object({
  amount: amountField,
});

export type ContributionFormValues = z.infer<typeof contributionSchema>;

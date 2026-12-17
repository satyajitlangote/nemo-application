import { z } from "zod";

// The server owns money conversion; this only gives immediate feedback
// while typing. Money stays a string in the form, like onboarding.

export const incomeSourceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name the source")
    .max(60, "Keep it under 60 characters"),
  amount: z
    .string()
    .min(1, "Enter an amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a number like 45000 or 45000.50"),
  frequency: z.enum(["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"], {
    message: "Pick how often it arrives",
  }),
  isPrimary: z.boolean().optional(),
});

export type IncomeSourceFormValues = z.infer<typeof incomeSourceSchema>;

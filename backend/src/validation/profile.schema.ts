import { z } from "zod";

const INCOME_FREQUENCIES = ["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"] as const;

// Amounts arrive in rupees; the money service is the only place they become paise.
const rupeesField = z
  .number({ required_error: "Enter an amount", invalid_type_error: "Enter an amount" })
  .min(0, "Enter 0 or more")
  .max(100_000_000, "That looks too large");

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Keep your name under 60 characters"),
  monthlyIncome: rupeesField,
  monthlyExpense: rupeesField,
  incomeFrequency: z.enum(INCOME_FREQUENCIES, {
    errorMap: () => ({ message: "Pick how often you are paid" }),
  }),
});

export type ProfileInput = z.infer<typeof profileSchema>;

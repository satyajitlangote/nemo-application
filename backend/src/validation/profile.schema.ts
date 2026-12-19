import { z } from "zod";
import { MAX_MONEY_RUPEES } from "../services/money.service.js";

// Monthly money estimates for the profile screen. Amounts arrive in rupees
// (the API owns conversion, like every other money input) and leave in
// paise. A blank field is unknown - null, never zero.

export const INCOME_FREQUENCIES = ["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"] as const;

const rupeesField = (label: string) =>
  z
    .number({ invalid_type_error: `${label} must be a number` })
    .min(0, `${label} can't be negative`)
    .max(MAX_MONEY_RUPEES, `${label} looks too large`)
    .nullable()
    .optional();

export const updateFinancialSchema = z.object({
  monthlyIncome: rupeesField("Income"),
  monthlyExpense: rupeesField("Expense"),
  incomeFrequency: z.enum(INCOME_FREQUENCIES, {
    errorMap: () => ({ message: "Pick how often you are paid" }),
  }).optional(),
});

export type UpdateFinancialInput = z.infer<typeof updateFinancialSchema>;

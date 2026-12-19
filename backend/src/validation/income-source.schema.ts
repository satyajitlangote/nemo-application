import { z } from "zod";
import { MAX_MONEY_RUPEES, IncomeFrequency } from "../services/money.service.js";

const FREQUENCIES = ["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"] as const satisfies readonly IncomeFrequency[];

// Money arrives in rupees; only money.service turns it into paise.
const moneyRupees = z
  .number({ required_error: "Enter an amount", invalid_type_error: "Enter an amount" })
  .positive("Enter an amount greater than zero")
  .max(MAX_MONEY_RUPEES, "That looks too large");

const nameField = z
  .string({ required_error: "Name the source" })
  .trim()
  .min(2, "Name the source")
  .max(60, "Keep it under 60 characters");

const frequencyField = z.enum(FREQUENCIES, {
  errorMap: () => ({ message: "Pick how often it arrives." }),
});

export const createIncomeSourceSchema = z.object({
  name: nameField,
  amount: moneyRupees,
  frequency: frequencyField,
  isPrimary: z.boolean().optional(),
});

/** Every field optional so a form can send only what it changed. */
export const updateIncomeSourceSchema = z.object({
  name: nameField.optional(),
  amount: moneyRupees.optional(),
  frequency: frequencyField.optional(),
  isPrimary: z.boolean().optional(),
});

export type CreateIncomeSourceInput = z.infer<typeof createIncomeSourceSchema>;
export type UpdateIncomeSourceInput = z.infer<typeof updateIncomeSourceSchema>;

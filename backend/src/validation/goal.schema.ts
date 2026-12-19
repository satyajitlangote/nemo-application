import { z } from "zod";
import { MAX_MONEY_RUPEES } from "../services/money.service.js";

// Money arrives in rupees; only money.service turns it into paise. A goal
// always has a target, while the monthly plan and the deadline are optional:
// absent means "not set", never zero.

const nameField = z
  .string({ required_error: "Name the goal" })
  .trim()
  .min(2, "Name the goal")
  .max(60, "Keep it under 60 characters");

const positiveRupees = z
  .number({ required_error: "Enter an amount", invalid_type_error: "Enter an amount" })
  .positive("Enter an amount greater than zero")
  .max(MAX_MONEY_RUPEES, "That looks too large");

const monthlyRupees = z
  .number({ invalid_type_error: "Enter an amount" })
  .min(0, "Enter zero or more")
  .max(MAX_MONEY_RUPEES, "That looks too large");

const monthField = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use a month like 2026-12");

export const createGoalSchema = z.object({
  name: nameField,
  target: positiveRupees,
  targetMonth: monthField.optional(),
  monthly: monthlyRupees.optional(),
});

/** Every field optional so a form can send only what it changed. */
export const updateGoalSchema = z.object({
  name: nameField.optional(),
  target: positiveRupees.optional(),
  /** null clears the deadline; absent leaves it alone. */
  targetMonth: monthField.nullable().optional(),
  /** null clears the monthly plan; absent leaves it alone. */
  monthly: monthlyRupees.nullable().optional(),
});

export const createContributionSchema = z.object({
  amount: positiveRupees,
  /** Absent means the current month, decided per request. */
  month: monthField.optional(),
});

export type CreateGoalInput = z.infer<typeof createGoalSchema>;
export type UpdateGoalInput = z.infer<typeof updateGoalSchema>;
export type CreateContributionInput = z.infer<typeof createContributionSchema>;

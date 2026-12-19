import { z } from "zod";
import { MAX_MONEY_RUPEES } from "../services/money.service.js";

export const SECTION_KEYS = [
  "personal",
  "income",
  "expenses",
  "financial",
  "goals",
  "challenges",
  "statement",
] as const;

export type SectionKey = (typeof SECTION_KEYS)[number];

export function isSectionKey(value: string): value is SectionKey {
  return (SECTION_KEYS as readonly string[]).includes(value);
}

const AGE_RANGES = [
  "AGE_18_24",
  "AGE_25_34",
  "AGE_35_44",
  "AGE_45_54",
  "AGE_55_64",
  "AGE_65_PLUS",
] as const;

const EMPLOYMENT_STATUSES = [
  "EMPLOYED",
  "SELF_EMPLOYED",
  "STUDENT",
  "RETIRED",
  "UNEMPLOYED",
] as const;

const INCOME_SOURCES = [
  "SALARY",
  "BUSINESS",
  "FREELANCE",
  "INVESTMENTS",
  "RENTAL",
  "PENSION",
  "OTHER",
] as const;

const PERIODS = ["MONTHLY", "ANNUAL"] as const;
const PAY_FREQUENCIES = ["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"] as const;

const GOALS = [
  "BUILD_SAVINGS",
  "CUT_SPENDING",
  "MANAGE_EXPENSES",
  "REDUCE_DEBT",
  "MAJOR_PURCHASE",
  "FINANCIAL_WELLNESS",
] as const;

const CHALLENGES = [
  "SAVING",
  "OVERSPENDING",
  "SPLITTING_PAYCHECK",
  "MANAGING_EXPENSES",
  "NO_PLAN",
] as const;

// Money arrives in rupees; only money.service turns it into paise.
const moneyRupees = z
  .number({ required_error: "Enter an amount", invalid_type_error: "Enter an amount" })
  .min(0, "Enter 0 or more")
  .max(MAX_MONEY_RUPEES, "That looks too large")
  .nullable()
  .optional();

// A blank text field means "unknown": it is stored as null, never as "".
function blankToNull(field: z.ZodString) {
  return z.preprocess((value) => (value === "" || value === undefined ? null : value), field.nullable());
}

function nullableEnum<T extends readonly [string, ...string[]]>(values: T, message: string) {
  return z.enum(values, { errorMap: () => ({ message }) }).nullable().optional();
}

export const personalSchema = z.object({
  name: blankToNull(z.string().trim().min(2, "Enter your name").max(60)),
  ageRange: nullableEnum(AGE_RANGES, "Pick an age range"),
  employmentStatus: nullableEnum(EMPLOYMENT_STATUSES, "Pick your employment status"),
  occupation: blankToNull(z.string().trim().max(80, "Keep it under 80 characters")),
});

export const incomeSchema = z.object({
  amount: moneyRupees,
  period: nullableEnum(PERIODS, "Pick monthly or annual"),
  primarySource: nullableEnum(INCOME_SOURCES, "Pick a source"),
  additionalSources: z.array(z.enum(INCOME_SOURCES)).default([]),
  payFrequency: nullableEnum(PAY_FREQUENCIES, "Pick how often you are paid"),
});

// Every fixed category except Debt Repayment (collected in the financial
// section). Keys mirror the categories one-to-one: HOUSING -> housing.
export const expensesSchema = z.object({
  housing: moneyRupees,
  groceries: moneyRupees,
  transportation: moneyRupees,
  utilities: moneyRupees,
  shopping: moneyRupees,
  entertainment: moneyRupees,
  subscriptions: moneyRupees,
  healthcare: moneyRupees,
  other: moneyRupees,
});

export const financialSchema = z.object({
  currentSavings: moneyRupees,
  existingDebt: moneyRupees,
  monthlyRepayment: moneyRupees,
  otherCommitments: moneyRupees,
});

export const goalsSchema = z.object({
  goals: z.array(z.enum(GOALS)).max(GOALS.length),
});

export const challengesSchema = z.object({
  challenges: z.array(z.enum(CHALLENGES)).max(CHALLENGES.length),
});

export const statementSchema = z.object({});

export const SECTION_SCHEMAS = {
  personal: personalSchema,
  income: incomeSchema,
  expenses: expensesSchema,
  financial: financialSchema,
  goals: goalsSchema,
  challenges: challengesSchema,
  statement: statementSchema,
} as const satisfies Record<SectionKey, z.ZodTypeAny>;

/** The body of PUT /api/onboarding/:section. */
export const saveSectionBodySchema = z.object({
  answers: z.unknown(),
  completed: z.boolean().optional(),
});

export type PersonalInput = z.infer<typeof personalSchema>;
export type IncomeInput = z.infer<typeof incomeSchema>;
export type ExpensesInput = z.infer<typeof expensesSchema>;
export type FinancialInput = z.infer<typeof financialSchema>;
export type GoalsInput = z.infer<typeof goalsSchema>;
export type ChallengesInput = z.infer<typeof challengesSchema>;
export type StatementInput = z.infer<typeof statementSchema>;

export type SectionInput =
  | PersonalInput
  | IncomeInput
  | ExpensesInput
  | FinancialInput
  | GoalsInput
  | ChallengesInput
  | StatementInput;

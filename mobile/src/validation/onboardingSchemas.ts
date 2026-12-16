import { z } from "zod";
import {
  AGE_RANGES,
  CHALLENGES,
  EMPLOYMENT_STATUSES,
  GOALS,
  INCOME_SOURCES,
  PAY_FREQUENCIES,
  PERIODS,
} from "../data/onboardingOptions";

// A money field is text while typing. Blank is allowed and means "unknown";
// anything typed must be a plain rupee amount.
const money = z.string().refine((value) => value === "" || /^\d+(\.\d{1,2})?$/.test(value), {
  message: "Enter a number like 45000 or 45000.50",
});

const name = z
  .string()
  .max(60, "Keep it under 60 characters")
  .refine((value) => value.trim() === "" || value.trim().length >= 2, {
    message: "Enter your name",
  });

export const personalFormSchema = z.object({
  name,
  ageRange: z.enum(AGE_RANGES).nullable(),
  employmentStatus: z.enum(EMPLOYMENT_STATUSES).nullable(),
  occupation: z.string().max(80, "Keep it under 80 characters"),
});

export const incomeFormSchema = z.object({
  amount: money,
  period: z.enum(PERIODS).nullable(),
  primarySource: z.enum(INCOME_SOURCES).nullable(),
  additionalSources: z.array(z.enum(INCOME_SOURCES)),
  payFrequency: z.enum(PAY_FREQUENCIES).nullable(),
});

export const expensesFormSchema = z.object({
  housing: money,
  groceries: money,
  transportation: money,
  utilities: money,
  shopping: money,
  entertainment: money,
  subscriptions: money,
  healthcare: money,
  other: money,
});

export const financialFormSchema = z.object({
  currentSavings: money,
  existingDebt: money,
  monthlyRepayment: money,
  otherCommitments: money,
});

export const goalsFormSchema = z.object({ goals: z.array(z.enum(GOALS)) });
export const challengesFormSchema = z.object({ challenges: z.array(z.enum(CHALLENGES)) });

export type PersonalForm = z.infer<typeof personalFormSchema>;
export type IncomeForm = z.infer<typeof incomeFormSchema>;
export type ExpensesForm = z.infer<typeof expensesFormSchema>;
export type FinancialForm = z.infer<typeof financialFormSchema>;
export type GoalsForm = z.infer<typeof goalsFormSchema>;
export type ChallengesForm = z.infer<typeof challengesFormSchema>;

/** Every section that has a form; the statement step holds no answers. */
export const FORM_SECTIONS = [
  "personal",
  "income",
  "expenses",
  "financial",
  "goals",
  "challenges",
] as const;
export type FormSection = (typeof FORM_SECTIONS)[number];

/** The schema that validates each section's form slice on Continue. */
export const FORM_SCHEMAS = {
  personal: personalFormSchema,
  income: incomeFormSchema,
  expenses: expensesFormSchema,
  financial: financialFormSchema,
  goals: goalsFormSchema,
  challenges: challengesFormSchema,
} as const satisfies Record<FormSection, z.ZodType<unknown>>;

export type OnboardingForm = {
  personal: PersonalForm;
  income: IncomeForm;
  expenses: ExpensesForm;
  financial: FinancialForm;
  goals: GoalsForm;
  challenges: ChallengesForm;
};

/** Every field starts unknown; income presets the common choices. */
export const EMPTY_FORM: OnboardingForm = {
  personal: { name: "", ageRange: null, employmentStatus: null, occupation: "" },
  income: {
    amount: "",
    period: "MONTHLY",
    primarySource: null,
    additionalSources: [],
    payFrequency: "MONTHLY",
  },
  expenses: {
    housing: "",
    groceries: "",
    transportation: "",
    utilities: "",
    shopping: "",
    entertainment: "",
    subscriptions: "",
    healthcare: "",
    other: "",
  },
  financial: {
    currentSavings: "",
    existingDebt: "",
    monthlyRepayment: "",
    otherCommitments: "",
  },
  goals: { goals: [] },
  challenges: { challenges: [] },
};

/** First message per field, ready to show under its input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}

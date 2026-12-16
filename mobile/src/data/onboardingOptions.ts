// The onboarding choices, shared by every screen. Values match the API
// contract exactly; labels are what the user reads.

export const AGE_RANGES = [
  "AGE_18_24",
  "AGE_25_34",
  "AGE_35_44",
  "AGE_45_54",
  "AGE_55_64",
  "AGE_65_PLUS",
] as const;
export type AgeRange = (typeof AGE_RANGES)[number];

export const EMPLOYMENT_STATUSES = [
  "EMPLOYED",
  "SELF_EMPLOYED",
  "STUDENT",
  "RETIRED",
  "UNEMPLOYED",
] as const;
export type EmploymentStatus = (typeof EMPLOYMENT_STATUSES)[number];

export const INCOME_SOURCES = [
  "SALARY",
  "BUSINESS",
  "FREELANCE",
  "INVESTMENTS",
  "RENTAL",
  "PENSION",
  "OTHER",
] as const;
export type IncomeSource = (typeof INCOME_SOURCES)[number];

export const PERIODS = ["MONTHLY", "ANNUAL"] as const;
export type Period = (typeof PERIODS)[number];

export const PAY_FREQUENCIES = ["WEEKLY", "FORTNIGHTLY", "MONTHLY", "YEARLY"] as const;
export type PayFrequency = (typeof PAY_FREQUENCIES)[number];

export const GOALS = [
  "BUILD_SAVINGS",
  "CUT_SPENDING",
  "MANAGE_EXPENSES",
  "REDUCE_DEBT",
  "MAJOR_PURCHASE",
  "FINANCIAL_WELLNESS",
] as const;
export type Goal = (typeof GOALS)[number];

export const CHALLENGES = [
  "SAVING",
  "OVERSPENDING",
  "SPLITTING_PAYCHECK",
  "MANAGING_EXPENSES",
  "NO_PLAN",
] as const;
export type Challenge = (typeof CHALLENGES)[number];

export type Option<T extends string = string> = { value: T; label: string };

export const AGE_RANGE_OPTIONS: Option<AgeRange>[] = [
  { value: "AGE_18_24", label: "18 – 24" },
  { value: "AGE_25_34", label: "25 – 34" },
  { value: "AGE_35_44", label: "35 – 44" },
  { value: "AGE_45_54", label: "45 – 54" },
  { value: "AGE_55_64", label: "55 – 64" },
  { value: "AGE_65_PLUS", label: "65 or above" },
];

export const EMPLOYMENT_OPTIONS: Option<EmploymentStatus>[] = [
  { value: "EMPLOYED", label: "Employed" },
  { value: "SELF_EMPLOYED", label: "Self-employed" },
  { value: "STUDENT", label: "Student" },
  { value: "RETIRED", label: "Retired" },
  { value: "UNEMPLOYED", label: "Not working right now" },
];

export const INCOME_SOURCE_OPTIONS: Option<IncomeSource>[] = [
  { value: "SALARY", label: "Salary" },
  { value: "BUSINESS", label: "Business" },
  { value: "FREELANCE", label: "Freelance" },
  { value: "INVESTMENTS", label: "Investments" },
  { value: "RENTAL", label: "Rent" },
  { value: "PENSION", label: "Pension" },
  { value: "OTHER", label: "Something else" },
];

export const PERIOD_OPTIONS: Option<Period>[] = [
  { value: "MONTHLY", label: "Monthly" },
  { value: "ANNUAL", label: "Annual" },
];

export const PAY_FREQUENCY_OPTIONS: Option<PayFrequency>[] = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "FORTNIGHTLY", label: "Every two weeks" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "YEARLY", label: "Once a year" },
];

export const GOAL_OPTIONS: Option<Goal>[] = [
  { value: "BUILD_SAVINGS", label: "Build savings" },
  { value: "CUT_SPENDING", label: "Cut unnecessary spending" },
  { value: "MANAGE_EXPENSES", label: "Manage expenses" },
  { value: "REDUCE_DEBT", label: "Reduce debt" },
  { value: "MAJOR_PURCHASE", label: "Save for a major purchase" },
  { value: "FINANCIAL_WELLNESS", label: "Feel better about money" },
];

export const CHALLENGE_OPTIONS: Option<Challenge>[] = [
  { value: "SAVING", label: "Saving money" },
  { value: "OVERSPENDING", label: "Overspending" },
  { value: "SPLITTING_PAYCHECK", label: "Splitting my paycheck" },
  { value: "MANAGING_EXPENSES", label: "Managing expenses" },
  { value: "NO_PLAN", label: "I have no plan yet" },
];

export const EMPLOYMENT_LABELS = new Map(EMPLOYMENT_OPTIONS.map((option) => [option.value, option.label]));
export const SOURCE_LABELS = new Map(INCOME_SOURCE_OPTIONS.map((option) => [option.value, option.label]));
export const GOAL_LABELS = new Map(GOAL_OPTIONS.map((option) => [option.value, option.label]));
export const CHALLENGE_LABELS = new Map(CHALLENGE_OPTIONS.map((option) => [option.value, option.label]));
export const AGE_RANGE_LABELS = new Map(AGE_RANGE_OPTIONS.map((option) => [option.value, option.label]));
export const PERIOD_LABELS = new Map(PERIOD_OPTIONS.map((option) => [option.value, option.label]));
export const PAY_FREQUENCY_LABELS = new Map(
  PAY_FREQUENCY_OPTIONS.map((option) => [option.value, option.label]),
);

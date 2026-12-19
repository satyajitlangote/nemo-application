// The sample dataset behind Settings' "Load sample data" button. Every
// amount is whole paise and every date lands inside the current UTC month,
// clamped to today so a demo account never shows future spending.

export type SampleTransaction = {
  type: "INCOME" | "EXPENSE";
  category: string;
  amountPaise: number;
  note: string;
  /** Day of the current month; clamped to today by sampleDate. */
  day: number;
};

export type SampleIncomeSource = {
  name: string;
  amountPaise: number;
  frequency: string;
  isPrimary: boolean;
};

export type SampleBudget = { category: string; limitPaise: number };

export type SampleGoal = {
  name: string;
  targetPaise: number;
  monthlyPaise: number;
  contributedPaise: number;
};

export const SAMPLE_INCOME_SOURCES: SampleIncomeSource[] = [
  { name: "Salary", amountPaise: 8_500_000, frequency: "MONTHLY", isPrimary: true },
  { name: "Freelance", amountPaise: 1_500_000, frequency: "FORTNIGHTLY", isPrimary: false },
];

export const SAMPLE_TRANSACTIONS: SampleTransaction[] = [
  { type: "INCOME", category: "Salary", amountPaise: 8_500_000, note: "Monthly salary", day: 1 },
  { type: "EXPENSE", category: "Housing", amountPaise: 2_200_000, note: "Rent", day: 1 },
  { type: "EXPENSE", category: "Groceries", amountPaise: 320_000, note: "Weekly groceries", day: 3 },
  { type: "EXPENSE", category: "Transportation", amountPaise: 120_000, note: "Fuel", day: 4 },
  { type: "EXPENSE", category: "Utilities", amountPaise: 215_000, note: "Electricity bill", day: 5 },
  { type: "EXPENSE", category: "Entertainment", amountPaise: 120_000, note: "Movie night", day: 6 },
  { type: "EXPENSE", category: "Groceries", amountPaise: 185_000, note: "Vegetables and fruit", day: 8 },
  { type: "EXPENSE", category: "Subscriptions", amountPaise: 64_900, note: "Streaming plan", day: 9 },
  { type: "EXPENSE", category: "Transportation", amountPaise: 34_000, note: "Metro card top-up", day: 10 },
  { type: "EXPENSE", category: "Utilities", amountPaise: 89_900, note: "Mobile recharge", day: 11 },
  { type: "EXPENSE", category: "Shopping", amountPaise: 249_900, note: "Running shoes", day: 12 },
  { type: "EXPENSE", category: "Groceries", amountPaise: 241_000, note: "Monthly groceries", day: 14 },
  { type: "EXPENSE", category: "Healthcare", amountPaise: 45_000, note: "Pharmacy", day: 15 },
  { type: "EXPENSE", category: "Entertainment", amountPaise: 89_000, note: "Dinner and a movie", day: 16 },
  { type: "EXPENSE", category: "Transportation", amountPaise: 22_000, note: "Auto rides", day: 17 },
  { type: "EXPENSE", category: "Other", amountPaise: 150_000, note: "Birthday gift", day: 18 },
];

export const SAMPLE_BUDGETS: SampleBudget[] = [
  { category: "Groceries", limitPaise: 800_000 },
  { category: "Transportation", limitPaise: 400_000 },
  { category: "Shopping", limitPaise: 500_000 },
  { category: "Entertainment", limitPaise: 300_000 },
];

export const SAMPLE_GOALS: SampleGoal[] = [
  { name: "Emergency fund", targetPaise: 10_000_000, monthlyPaise: 1_000_000, contributedPaise: 3_500_000 },
  { name: "Goa trip", targetPaise: 4_000_000, monthlyPaise: 500_000, contributedPaise: 1_200_000 },
];

/** Monthly estimates so the dashboard has numbers before any transaction. */
export const SAMPLE_PROFILE = { incomePaise: 10_000_000, expensePaise: 6_500_000 };

/** A date in this UTC month on `day`, never later than today. */
export function sampleDate(day: number): Date {
  const today = new Date();
  const clamped = Math.min(day, today.getUTCDate());
  return new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), clamped));
}

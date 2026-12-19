// Every money value in Nemo is an integer number of paise. This file is the
// only place calculations happen; the app and the AI only ever explain them.

export type IncomeFrequency = "WEEKLY" | "FORTNIGHTLY" | "MONTHLY" | "YEARLY";

export type MonthInput = {
  confirmedIncomePaise: number;
  confirmedExpensePaise: number;
  goalContributionPaise: number;
  /** Monthly figure typed during onboarding, or null when there is none. */
  onboardingIncomePaise: number | null;
  onboardingExpensePaise: number | null;
};

export type MonthSummary = {
  incomePaise: number;
  expensePaise: number;
  goalContributionPaise: number;
  availableBalancePaise: number;
  incomeIsEstimate: boolean;
  expenseIsEstimate: boolean;
  availableBalanceIsEstimate: boolean;
};

const PAINTE_PER_RUPEE = 100;

// The largest rupee amount any form may send: 21,474,836 rupees is
// 2,147,483,600 paise, just inside the signed 32-bit paise column. Above
// that the database write fails instead of the form rejecting the input.
export const MAX_MONEY_RUPEES = 21_474_836;

/** Converts a rupee amount typed by a user into whole paise. */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * PAINTE_PER_RUPEE);
}

/** Frequency-to-monthly multipliers: weekly x52/12, fortnightly x26/12. */
export function toMonthlyPaise(amountPaise: number, frequency: IncomeFrequency): number {
  if (frequency === "WEEKLY") return Math.round((amountPaise * 52) / 12);
  if (frequency === "FORTNIGHTLY") return Math.round((amountPaise * 26) / 12);
  if (frequency === "YEARLY") return Math.round(amountPaise / 12);
  return amountPaise;
}

/** Sums a list of amounts, ignoring anything that is not a whole number. */
export function sumPaise(amounts: readonly number[]): number {
  return amounts.reduce((total, amount) => total + amount, 0);
}

export type BudgetStatus = "OK" | "WARNING" | "OVER";

export type BudgetHealth = {
  /** spent / limit, or null when the limit is zero and there is no ratio. */
  progress: number | null;
  status: BudgetStatus;
};

/**
 * How a budget is doing. Zero limit means nothing to divide by: progress is
 * null and any spending at all is over. 80% warns, 100% and above is over.
 */
export function budgetHealth(limitPaise: number, spentPaise: number): BudgetHealth {
  if (limitPaise <= 0) return { progress: null, status: spentPaise > 0 ? "OVER" : "OK" };
  const progress = spentPaise / limitPaise;
  if (progress >= 1) return { progress, status: "OVER" };
  if (progress >= 0.8) return { progress, status: "WARNING" };
  return { progress, status: "OK" };
}

export type GoalHealth = {
  /** contributed / target; 1 or more once the goal is met. */
  progress: number;
  completed: boolean;
};

/** A goal's progress, decided by integer paise rather than the ratio. */
export function goalHealth(targetPaise: number, contributedPaise: number): GoalHealth {
  if (targetPaise <= 0) return { progress: 0, completed: false };
  return {
    progress: contributedPaise / targetPaise,
    completed: contributedPaise >= targetPaise,
  };
}

/**
 * Builds the month totals. Income and expense are each either the confirmed
 * total or the onboarding estimate - never both added together.
 */
export function buildMonthSummary(input: MonthInput): MonthSummary {
  const incomeIsEstimate = input.confirmedIncomePaise === 0 && input.onboardingIncomePaise !== null;
  const expenseIsEstimate =
    input.confirmedExpensePaise === 0 && input.onboardingExpensePaise !== null;

  const incomePaise = incomeIsEstimate ? input.onboardingIncomePaise ?? 0 : input.confirmedIncomePaise;
  const expensePaise = expenseIsEstimate
    ? input.onboardingExpensePaise ?? 0
    : input.confirmedExpensePaise;

  return {
    incomePaise,
    expensePaise,
    goalContributionPaise: input.goalContributionPaise,
    availableBalancePaise: incomePaise - expensePaise - input.goalContributionPaise,
    incomeIsEstimate,
    expenseIsEstimate,
    availableBalanceIsEstimate: incomeIsEstimate || expenseIsEstimate,
  };
}

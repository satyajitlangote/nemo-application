import { prisma } from "../lib/prisma.js";
import {
  budgetHealth,
  buildMonthSummary,
  type BudgetStatus,
  type IncomeFrequency,
  type MonthSummary,
  sumPaise,
  toMonthlyPaise,
} from "./money.service.js";

export type CategorySpend = { category: string; spentPaise: number };

export type MonthSummaryView = MonthSummary & {
  month: string;
  /** Confirmed spending grouped by category, biggest first. */
  byCategory: CategorySpend[];
};

export type BudgetView = {
  id: string;
  category: string;
  limitPaise: number;
  spentPaise: number;
  remainingPaise: number;
  /** spent / limit for the ring; null when the limit is zero. */
  progress: number | null;
  /** OK, WARNING from 80% and OVER from 100% - decided by the server. */
  status: BudgetStatus;
};

export type BudgetsView = {
  month: string;
  budgets: BudgetView[];
  totalLimitPaise: number;
  totalSpentPaise: number;
  /** totalLimit - totalSpent; negative when the month is over budget. */
  totalRemainingPaise: number;
  /** totalSpent / totalLimit for the header ring; null with no limit set. */
  progress: number | null;
  status: BudgetStatus;
};

type ConfirmedRow = { type: string; category: string; amountPaise: number };

type BudgetRow = { id: string; category: string; limitPaise: number };

/** The month as a half-open UTC range: [01..01 next month). */
export function monthRange(month: string): { start: Date; end: Date } {
  const parts = month.split("-");
  const year = Number(parts[0]);
  const monthNumber = Number(parts[1]);
  const start = new Date(Date.UTC(year, monthNumber - 1, 1));
  const end = new Date(Date.UTC(year, monthNumber, 1));
  return { start, end };
}

async function confirmedRows(userId: string, month: string): Promise<ConfirmedRow[]> {
  const { start, end } = monthRange(month);
  return prisma.transaction.findMany({
    where: { userId, status: "CONFIRMED", occurredOn: { gte: start, lt: end } },
    select: { type: true, category: true, amountPaise: true },
  });
}

function totalOfType(rows: ConfirmedRow[], type: string): number {
  return sumPaise(rows.filter((row) => row.type === type).map((row) => row.amountPaise));
}

/** Expense totals for the month, biggest category first. Pure and shared. */
export function categoryTotals(rows: ConfirmedRow[]): CategorySpend[] {
  const totals = new Map<string, number>();
  for (const row of rows) {
    if (row.type !== "EXPENSE") continue;
    totals.set(row.category, (totals.get(row.category) ?? 0) + row.amountPaise);
  }
  return [...totals.entries()]
    .map(([category, spentPaise]) => ({ category, spentPaise }))
    .sort((left, right) => right.spentPaise - left.spentPaise);
}

/**
 * The income estimate: recurring sources normalised to a month when any
 * exist, otherwise the figure typed during onboarding. Null means unknown.
 */
async function incomeEstimatePaise(userId: string): Promise<number | null> {
  const sources = await prisma.incomeSource.findMany({
    where: { userId },
    select: { amountPaise: true, frequency: true },
  });
  if (sources.length > 0) {
    return sumPaise(
      sources.map((source) => toMonthlyPaise(source.amountPaise, source.frequency as IncomeFrequency)),
    );
  }
  const profile = await prisma.financialProfile.findUnique({
    where: { userId },
    select: { monthlyIncomePaise: true },
  });
  return profile?.monthlyIncomePaise ?? null;
}

async function onboardingExpensePaise(userId: string): Promise<number | null> {
  const profile = await prisma.financialProfile.findUnique({
    where: { userId },
    select: { monthlyExpensePaise: true },
  });
  return profile?.monthlyExpensePaise ?? null;
}

async function goalContributionsPaise(userId: string, month: string): Promise<number> {
  const rows = await prisma.savingsContribution.findMany({
    where: { userId, month },
    select: { amountPaise: true },
  });
  return sumPaise(rows.map((row) => row.amountPaise));
}

/** Month totals for the dashboard: confirmed first, labelled estimate after. */
export async function getMonthSummary(userId: string, month: string): Promise<MonthSummaryView> {
  const rows = await confirmedRows(userId, month);
  const [estimateIncome, estimateExpense, goalContributionPaise] = await Promise.all([
    incomeEstimatePaise(userId),
    onboardingExpensePaise(userId),
    goalContributionsPaise(userId, month),
  ]);

  const summary = buildMonthSummary({
    confirmedIncomePaise: totalOfType(rows, "INCOME"),
    confirmedExpensePaise: totalOfType(rows, "EXPENSE"),
    goalContributionPaise,
    onboardingIncomePaise: estimateIncome,
    onboardingExpensePaise: estimateExpense,
  });

  return { month, ...summary, byCategory: categoryTotals(rows) };
}

export async function spentByCategory(userId: string, month: string): Promise<CategorySpend[]> {
  return categoryTotals(await confirmedRows(userId, month));
}

function toBudgetView(row: BudgetRow, spentPaise: number): BudgetView {
  const health = budgetHealth(row.limitPaise, spentPaise);
  return {
    id: row.id,
    category: row.category,
    limitPaise: row.limitPaise,
    spentPaise,
    remainingPaise: row.limitPaise - spentPaise,
    progress: health.progress,
    status: health.status,
  };
}

/** Budget rows for the month joined with live spending from transactions. */
export async function listBudgets(userId: string, month: string): Promise<BudgetsView> {
  const [rows, spends] = await Promise.all([
    prisma.budget.findMany({ where: { userId, month }, orderBy: { category: "asc" } }),
    spentByCategory(userId, month),
  ]);

  const spentBy = new Map(spends.map((spend) => [spend.category, spend.spentPaise]));
  const budgets = rows.map((row) => toBudgetView(row, spentBy.get(row.category) ?? 0));

  const totalLimitPaise = sumPaise(budgets.map((budget) => budget.limitPaise));
  const totalSpentPaise = sumPaise(budgets.map((budget) => budget.spentPaise));
  const health = budgetHealth(totalLimitPaise, totalSpentPaise);

  return {
    month,
    budgets,
    totalLimitPaise,
    totalSpentPaise,
    totalRemainingPaise: totalLimitPaise - totalSpentPaise,
    progress: health.progress,
    status: health.status,
  };
}

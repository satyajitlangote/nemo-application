import { prisma } from "../lib/prisma.js";
import { listIncomeSources, type IncomeSourceDto } from "./income-source.service.js";
import { goalHealth } from "./money.service.js";
import {
  type BudgetView,
  type CategorySpend,
  getMonthSummary,
  listBudgets,
} from "./summary.service.js";
import { listTransactions, type TransactionDto } from "./transaction.service.js";

export type GoalContext = {
  id: string;
  name: string;
  targetPaise: number;
  /** Planned amount per month, or null when the user set no plan. */
  monthlyContributionPaise: number | null;
  /** All contributions ever, so progress is the goal's real state. */
  contributedPaise: number;
  /** contributed / target from goalHealth; 1 once the goal is met. */
  progress: number;
  completed: boolean;
};

export type AiContext = {
  month: string;
  generatedAt: string;
  income: {
    paise: number;
    isEstimate: boolean;
    sources: IncomeSourceDto[];
  };
  expenses: {
    paise: number;
    isEstimate: boolean;
    byCategory: CategorySpend[];
  };
  budgets: BudgetView[];
  goals: GoalContext[];
  recentTransactions: TransactionDto[];
};

/**
 * Everything the assistant is allowed to say about this month, read fresh
 * from the database on every call - there is no cache to go stale, so a
 * change made a second ago is already in the next snapshot.
 */
export async function buildAiContext(userId: string, month: string): Promise<AiContext> {
  const [summary, budgets, sources, goals, recent] = await Promise.all([
    getMonthSummary(userId, month),
    listBudgets(userId, month),
    listIncomeSources(userId),
    loadGoals(userId),
    listTransactions(userId, { page: 1, pageSize: 5 }),
  ]);

  return {
    month,
    generatedAt: new Date().toISOString(),
    income: {
      paise: summary.incomePaise,
      isEstimate: summary.incomeIsEstimate,
      sources,
    },
    expenses: {
      paise: summary.expensePaise,
      isEstimate: summary.expenseIsEstimate,
      byCategory: summary.byCategory,
    },
    budgets: budgets.budgets,
    goals,
    recentTransactions: recent.items,
  };
}

export async function loadGoals(userId: string): Promise<GoalContext[]> {
  const [goals, contributions] = await Promise.all([
    prisma.savingsGoal.findMany({ where: { userId }, orderBy: { createdAt: "asc" } }),
    prisma.savingsContribution.findMany({
      where: { userId },
      select: { goalId: true, amountPaise: true },
    }),
  ]);

  const contributedByGoal = new Map<string, number>();
  for (const row of contributions) {
    contributedByGoal.set(row.goalId, (contributedByGoal.get(row.goalId) ?? 0) + row.amountPaise);
  }

  return goals.map((goal) => {
    const contributedPaise = contributedByGoal.get(goal.id) ?? 0;
    const health = goalHealth(goal.targetPaise, contributedPaise);
    return {
      id: goal.id,
      name: goal.name,
      targetPaise: goal.targetPaise,
      monthlyContributionPaise: goal.monthlyContributionPaise,
      contributedPaise,
      progress: health.progress,
      completed: health.completed,
    };
  });
}

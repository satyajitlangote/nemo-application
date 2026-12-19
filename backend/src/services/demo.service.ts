import type { Prisma } from "@prisma/client";
import { HttpError } from "../lib/http-error.js";
import { currentUtcMonth } from "../lib/month.js";
import { prisma } from "../lib/prisma.js";
import {
  SAMPLE_BUDGETS,
  SAMPLE_GOALS,
  SAMPLE_INCOME_SOURCES,
  SAMPLE_PROFILE,
  SAMPLE_TRANSACTIONS,
  sampleDate,
} from "./demo-data.js";

export type SampleDataCounts = {
  incomeSources: number;
  transactions: number;
  budgets: number;
  goals: number;
  contributions: number;
};

/** Demo accounts only: the local part of the email starts with "demo". */
export function isDemoEmail(email: string): boolean {
  return email.split("@")[0]?.toLowerCase().startsWith("demo") ?? false;
}

/**
 * Replaces the caller's money data with the sample set in one transaction,
 * so a demo account can be reset to a full-looking state at any time.
 * Chats, onboarding answers and notification switches are left alone.
 */
export async function loadSampleData(userId: string): Promise<SampleDataCounts> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new HttpError("Account not found.", 404);
  }
  if (!isDemoEmail(user.email)) {
    throw new HttpError("Sample data is only available on demo accounts.", 403);
  }

  return prisma.$transaction(async (tx) => {
    await clearMoneyData(tx, userId);
    const incomeSources = await insertIncomeSources(tx, userId);
    const transactions = await insertTransactions(tx, userId);
    const budgets = await insertBudgets(tx, userId);
    const goals = await insertGoals(tx, userId);
    await setProfileEstimate(tx, userId);
    return { incomeSources, transactions, budgets, ...goals };
  });
}

async function clearMoneyData(tx: Prisma.TransactionClient, userId: string): Promise<void> {
  await tx.transaction.deleteMany({ where: { userId } });
  await tx.incomeSource.deleteMany({ where: { userId } });
  await tx.budget.deleteMany({ where: { userId } });
  await tx.savingsContribution.deleteMany({ where: { userId } });
  await tx.savingsGoal.deleteMany({ where: { userId } });
  await tx.bankStatement.deleteMany({ where: { userId } });
}

async function insertIncomeSources(tx: Prisma.TransactionClient, userId: string): Promise<number> {
  for (const source of SAMPLE_INCOME_SOURCES) {
    await tx.incomeSource.create({
      data: {
        userId,
        name: source.name,
        amountPaise: source.amountPaise,
        frequency: source.frequency,
        isPrimary: source.isPrimary,
      },
    });
  }
  return SAMPLE_INCOME_SOURCES.length;
}

async function insertTransactions(tx: Prisma.TransactionClient, userId: string): Promise<number> {
  for (const row of SAMPLE_TRANSACTIONS) {
    await tx.transaction.create({
      data: {
        userId,
        type: row.type,
        category: row.category,
        amountPaise: row.amountPaise,
        note: row.note,
        occurredOn: sampleDate(row.day),
      },
    });
  }
  return SAMPLE_TRANSACTIONS.length;
}

async function insertBudgets(tx: Prisma.TransactionClient, userId: string): Promise<number> {
  const month = currentUtcMonth();
  for (const budget of SAMPLE_BUDGETS) {
    await tx.budget.create({
      data: { userId, category: budget.category, limitPaise: budget.limitPaise, month },
    });
  }
  return SAMPLE_BUDGETS.length;
}

async function insertGoals(
  tx: Prisma.TransactionClient,
  userId: string,
): Promise<{ goals: number; contributions: number }> {
  const month = currentUtcMonth();
  let contributions = 0;
  for (const goal of SAMPLE_GOALS) {
    const created = await tx.savingsGoal.create({
      data: {
        userId,
        name: goal.name,
        targetPaise: goal.targetPaise,
        monthlyContributionPaise: goal.monthlyPaise,
        targetMonth: null,
      },
    });
    await tx.savingsContribution.create({
      data: { userId, goalId: created.id, amountPaise: goal.contributedPaise, month },
    });
    contributions += 1;
  }
  return { goals: SAMPLE_GOALS.length, contributions };
}

/** Keeps the dashboard's fallback estimates in step with the sample set. */
async function setProfileEstimate(tx: Prisma.TransactionClient, userId: string): Promise<void> {
  const data = {
    monthlyIncomePaise: SAMPLE_PROFILE.incomePaise,
    monthlyExpensePaise: SAMPLE_PROFILE.expensePaise,
    incomeFrequency: "MONTHLY",
  };
  const existing = await tx.financialProfile.findUnique({ where: { userId } });
  if (existing) {
    await tx.financialProfile.update({ where: { userId }, data });
    return;
  }
  await tx.financialProfile.create({ data: { userId, ...data } });
}

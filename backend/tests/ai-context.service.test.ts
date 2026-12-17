import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { buildAiContext } from "../src/services/ai-context.service.js";
import { createTransaction } from "../src/services/transaction.service.js";

function seedTransaction(userId: string, amountPaise: number, date: string, category = "Groceries") {
  db.transaction.push({
    id: `t-${db.transaction.length + 1}`,
    userId,
    type: "EXPENSE",
    category,
    amountPaise,
    note: `shop ${date}`,
    occurredOn: new Date(`${date}T00:00:00Z`),
    status: "CONFIRMED",
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

beforeEach(resetDb);

describe("buildAiContext", () => {
  it("reads a fresh snapshot: a change made now is already in the next one", async () => {
    const before = await buildAiContext("user-a", "2026-12");
    expect(before.expenses.paise).toBe(0);

    await createTransaction("user-a", {
      amount: 250,
      category: "Housing",
      date: "2026-12-16",
      description: "Same-day edit",
    });

    const after = await buildAiContext("user-a", "2026-12");
    expect(after.expenses.paise).toBe(25000);
    expect(after.generatedAt >= before.generatedAt).toBe(true);
    expect(after.recentTransactions[0]?.note).toBe("Same-day edit");
  });

  it("carries the income estimate with its sources and label", async () => {
    db.incomeSource.push({
      id: "is-1",
      userId: "user-a",
      name: "Salary",
      amountPaise: 4500000,
      frequency: "MONTHLY",
      isPrimary: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const context = await buildAiContext("user-a", "2026-12");
    expect(context.income.isEstimate).toBe(true);
    expect(context.income.paise).toBe(4500000);
    expect(context.income.sources).toHaveLength(1);
    expect(context.income.sources[0]?.monthlyPaise).toBe(4500000);
    expect(context.expenses.isEstimate).toBe(false);
  });

  it("returns at most five recent transactions, newest date first", async () => {
    for (let day = 1; day <= 7; day += 1) {
      seedTransaction("user-a", day * 100, `2026-12-${String(day).padStart(2, "0")}`);
    }

    const context = await buildAiContext("user-a", "2026-12");
    expect(context.recentTransactions).toHaveLength(5);
    expect(context.recentTransactions[0]?.occurredOn).toBe("2026-12-07");
    expect(context.recentTransactions[4]?.occurredOn).toBe("2026-12-03");
  });

  it("joins budgets and goals with their month contributions", async () => {
    db.budget.push({ id: "b1", userId: "user-a", category: "Housing", limitPaise: 200000, month: "2026-12" });
    db.savingsGoal.push({
      id: "g1",
      userId: "user-a",
      name: "Emergency fund",
      targetPaise: 3000000,
      monthlyContributionPaise: 50000,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    db.savingsContribution.push({ id: "sc-1", userId: "user-a", goalId: "g1", amountPaise: 20000, month: "2026-12" });
    seedTransaction("user-a", 100000, "2026-12-05", "Housing");

    const context = await buildAiContext("user-a", "2026-12");
    expect(context.budgets).toHaveLength(1);
    expect(context.budgets[0]?.spentPaise).toBe(100000);
    expect(context.goals).toEqual([
      expect.objectContaining({
        id: "g1",
        contributedPaise: 20000,
        targetPaise: 3000000,
        monthlyContributionPaise: 50000,
        completed: false,
      }),
    ]);
    expect(context.goals[0]?.progress).toBeCloseTo(20000 / 3000000);
  });

  it("counts contributions from every month, not just the one asked for", async () => {
    db.savingsGoal.push({
      id: "g1",
      userId: "user-a",
      name: "Emergency fund",
      targetPaise: 3000000,
      monthlyContributionPaise: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    db.savingsContribution.push({ id: "sc-1", userId: "user-a", goalId: "g1", amountPaise: 1500000, month: "2026-11" });
    db.savingsContribution.push({ id: "sc-2", userId: "user-a", goalId: "g1", amountPaise: 1500000, month: "2026-12" });

    const context = await buildAiContext("user-a", "2026-12");
    expect(context.goals[0]?.contributedPaise).toBe(3000000);
    expect(context.goals[0]?.completed).toBe(true);
    expect(context.goals[0]?.monthlyContributionPaise).toBeNull();
  });

  it("keeps one account's context out of another's", async () => {
    seedTransaction("user-b", 888888, "2026-12-05");

    const mine = await buildAiContext("user-a", "2026-12");
    const theirs = await buildAiContext("user-b", "2026-12");
    expect(mine.expenses.paise).toBe(0);
    expect(mine.recentTransactions).toEqual([]);
    expect(theirs.expenses.paise).toBe(888888);
    expect(theirs.recentTransactions).toHaveLength(1);
  });
});

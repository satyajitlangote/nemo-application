import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { getMonthSummary, listBudgets } from "../src/services/summary.service.js";

type SeedTxn = {
  userId?: string;
  type?: string;
  category?: string;
  amountPaise: number;
  date: string;
  status?: string;
};

function seedTxn({ userId = "user-a", type = "EXPENSE", category = "Groceries", amountPaise, date, status = "CONFIRMED" }: SeedTxn) {
  db.transaction.push({
    id: `t-${db.transaction.length + 1}`,
    userId,
    type,
    category,
    amountPaise,
    note: null,
    occurredOn: new Date(`${date}T00:00:00Z`),
    status,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

function seedProfile(userId: string, incomePaise: number | null, expensePaise: number | null) {
  db.financialProfile.push({ id: `fp-${userId}`, userId, monthlyIncomePaise: incomePaise, monthlyExpensePaise: expensePaise });
}

function seedSource(userId: string, amountPaise: number, frequency: string) {
  db.incomeSource.push({
    id: `is-${db.incomeSource.length + 1}`,
    userId,
    name: "Salary",
    amountPaise,
    frequency,
    isPrimary: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

beforeEach(resetDb);

describe("getMonthSummary", () => {
  it("falls back to the onboarding estimate and labels it", async () => {
    seedProfile("user-a", 500000, 300000);

    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.incomePaise).toBe(500000);
    expect(summary.expensePaise).toBe(300000);
    expect(summary.incomeIsEstimate).toBe(true);
    expect(summary.expenseIsEstimate).toBe(true);
    expect(summary.availableBalanceIsEstimate).toBe(true);
    expect(summary.availableBalancePaise).toBe(200000);
  });

  it("prefers confirmed transactions over the estimate", async () => {
    seedProfile("user-a", 500000, 300000);
    seedTxn({ amountPaise: 100000, date: "2026-12-10" });

    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.expensePaise).toBe(100000);
    expect(summary.expenseIsEstimate).toBe(false);
    // Income still has no confirmed rows, so the balance mixes confirmed
    // spending with an estimated income - it stays an estimate.
    expect(summary.availableBalanceIsEstimate).toBe(true);
  });

  it("uses income sources as the income estimate, frequency-normalised", async () => {
    seedProfile("user-a", 999999, null);
    seedSource("user-a", 100000, "WEEKLY"); // ₹1,000/week -> ₹4,333.33/mo

    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.incomePaise).toBe(Math.round((100000 * 52) / 12));
    expect(summary.incomeIsEstimate).toBe(true);
  });

  it("lets a confirmed income row override the sources estimate", async () => {
    seedSource("user-a", 100000, "WEEKLY");
    seedTxn({ type: "INCOME", category: "Salary", amountPaise: 600000, date: "2026-12-01" });

    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.incomePaise).toBe(600000);
    expect(summary.incomeIsEstimate).toBe(false);
  });

  it("knows nothing as zero with no estimate flag, never as a fake figure", async () => {
    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.incomePaise).toBe(0);
    expect(summary.expensePaise).toBe(0);
    expect(summary.incomeIsEstimate).toBe(false);
    expect(summary.expenseIsEstimate).toBe(false);
    expect(summary.byCategory).toEqual([]);
  });

  it("groups confirmed expenses by category, biggest first, skipping pending", async () => {
    seedTxn({ category: "Housing", amountPaise: 100000, date: "2026-12-01" });
    seedTxn({ category: "Groceries", amountPaise: 50000, date: "2026-12-02" });
    seedTxn({ category: "Groceries", amountPaise: 25000, date: "2026-12-03" });
    seedTxn({ category: "Shopping", amountPaise: 999999, date: "2026-12-04", status: "PENDING" });

    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.byCategory).toEqual([
      { category: "Housing", spentPaise: 100000 },
      { category: "Groceries", spentPaise: 75000 },
    ]);
    expect(summary.expensePaise).toBe(175000);
  });

  it("counts only the requested month", async () => {
    seedTxn({ amountPaise: 10000, date: "2026-11-30" });
    seedTxn({ amountPaise: 20000, date: "2026-12-31" });
    seedTxn({ amountPaise: 40000, date: "2027-01-01" });

    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.expensePaise).toBe(20000);
  });

  it("subtracts goal contributions from the available balance", async () => {
    seedProfile("user-a", 500000, null);
    seedTxn({ amountPaise: 100000, date: "2026-12-10" });
    db.savingsContribution.push({ id: "sc-1", userId: "user-a", goalId: "g1", amountPaise: 50000, month: "2026-12" });

    const summary = await getMonthSummary("user-a", "2026-12");
    expect(summary.goalContributionPaise).toBe(50000);
    expect(summary.availableBalancePaise).toBe(350000);
  });

  it("keeps one user's month out of another's", async () => {
    seedTxn({ userId: "user-b", amountPaise: 777777, date: "2026-12-05" });

    const mine = await getMonthSummary("user-a", "2026-12");
    const theirs = await getMonthSummary("user-b", "2026-12");
    expect(mine.expensePaise).toBe(0);
    expect(theirs.expensePaise).toBe(777777);
  });
});

describe("listBudgets", () => {
  it("joins each limit with live spending for the month", async () => {
    db.budget.push({ id: "b1", userId: "user-a", category: "Housing", limitPaise: 200000, month: "2026-12" });
    db.budget.push({ id: "b2", userId: "user-a", category: "Groceries", limitPaise: 100000, month: "2026-12" });
    seedTxn({ category: "Housing", amountPaise: 100000, date: "2026-12-01" });
    seedTxn({ category: "Housing", amountPaise: 50000, date: "2026-12-06" });

    const view = await listBudgets("user-a", "2026-12");
    expect(view.totalLimitPaise).toBe(300000);
    expect(view.totalSpentPaise).toBe(150000);
    expect(view.totalRemainingPaise).toBe(150000);
    expect(view.progress).toBeCloseTo(0.5);
    expect(view.status).toBe("OK");

    const housing = view.budgets.find((budget) => budget.category === "Housing");
    expect(housing?.spentPaise).toBe(150000);
    expect(housing?.remainingPaise).toBe(50000);
    expect(housing?.progress).toBeCloseTo(0.75);
    expect(housing?.status).toBe("OK");

    const groceries = view.budgets.find((budget) => budget.category === "Groceries");
    expect(groceries?.spentPaise).toBe(0);
    expect(groceries?.remainingPaise).toBe(100000);
  });

  it("returns an empty list for a month with no budgets", async () => {
    const view = await listBudgets("user-a", "2026-12");
    expect(view.budgets).toEqual([]);
    expect(view.totalLimitPaise).toBe(0);
    expect(view.totalSpentPaise).toBe(0);
    expect(view.totalRemainingPaise).toBe(0);
    // Nothing to divide by, so there is no ratio to show.
    expect(view.progress).toBeNull();
    expect(view.status).toBe("OK");
  });

  it("warns at 80% and reports over from 100%", async () => {
    db.budget.push({ id: "b1", userId: "user-a", category: "Groceries", limitPaise: 100000, month: "2026-12" });
    db.budget.push({ id: "b2", userId: "user-a", category: "Shopping", limitPaise: 50000, month: "2026-12" });
    seedTxn({ category: "Groceries", amountPaise: 80000, date: "2026-12-03" });
    seedTxn({ category: "Shopping", amountPaise: 50001, date: "2026-12-04" });

    const view = await listBudgets("user-a", "2026-12");
    const groceries = view.budgets.find((budget) => budget.category === "Groceries");
    expect(groceries?.progress).toBeCloseTo(0.8);
    expect(groceries?.status).toBe("WARNING");

    const shopping = view.budgets.find((budget) => budget.category === "Shopping");
    expect(shopping?.status).toBe("OVER");
    // The monthly total is the sum of the categories: 130001 / 150000.
    expect(view.status).toBe("WARNING");
  });

  it("treats a zero limit as no ratio, but any spending as over", async () => {
    db.budget.push({ id: "b1", userId: "user-a", category: "Entertainment", limitPaise: 0, month: "2026-12" });
    db.budget.push({ id: "b2", userId: "user-a", category: "Housing", limitPaise: 0, month: "2026-12" });
    seedTxn({ category: "Entertainment", amountPaise: 1, date: "2026-12-05" });

    const view = await listBudgets("user-a", "2026-12");
    const spent = view.budgets.find((budget) => budget.category === "Entertainment");
    expect(spent?.progress).toBeNull();
    expect(spent?.status).toBe("OVER");

    const untouched = view.budgets.find((budget) => budget.category === "Housing");
    expect(untouched?.progress).toBeNull();
    expect(untouched?.status).toBe("OK");
  });

  it("shows an overspent budget as negative remaining, not a clamped zero", async () => {
    db.budget.push({ id: "b1", userId: "user-a", category: "Shopping", limitPaise: 400000, month: "2026-12" });
    seedTxn({ category: "Shopping", amountPaise: 410000, date: "2026-12-02" });

    const view = await listBudgets("user-a", "2026-12");
    expect(view.budgets[0]?.remainingPaise).toBe(-10000);
    expect(view.budgets[0]?.progress).toBeCloseTo(1.025);
    expect(view.budgets[0]?.status).toBe("OVER");
    expect(view.totalRemainingPaise).toBe(-10000);
  });
});

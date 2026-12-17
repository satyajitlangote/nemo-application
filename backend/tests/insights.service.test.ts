import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { getInsights, type Insight } from "../src/services/insights.service.js";

type SeedTxn = {
  userId?: string;
  type?: string;
  category?: string;
  amountPaise: number;
  date: string;
};

function seedTxn({
  userId = "user-a",
  type = "EXPENSE",
  category = "Groceries",
  amountPaise,
  date,
}: SeedTxn) {
  db.transaction.push({
    id: `t-${db.transaction.length + 1}`,
    userId,
    type,
    category,
    amountPaise,
    note: null,
    occurredOn: new Date(`${date}T00:00:00Z`),
    status: "CONFIRMED",
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

function seedBudget(category: string, limitPaise: number, userId = "user-a") {
  db.budget.push({
    id: `b-${db.budget.length + 1}`,
    userId,
    category,
    limitPaise,
    month: "2026-12",
  });
}

function seedProfile(userId: string, incomePaise: number, expensePaise: number) {
  db.financialProfile.push({
    id: `fp-${userId}`,
    userId,
    monthlyIncomePaise: incomePaise,
    monthlyExpensePaise: expensePaise,
  });
}

function keysOf(insights: Insight[]): string[] {
  return insights.map((insight) => insight.key);
}

async function insightKeys(): Promise<string[]> {
  const view = await getInsights("user-a", "2026-12");
  return keysOf(view.insights);
}

function findInsight(insights: Insight[], key: string): Insight | undefined {
  return insights.find((insight) => insight.key === key);
}

beforeEach(resetDb);

describe("getInsights", () => {
  it("says nothing when the month has no data to support a rule", async () => {
    const view = await getInsights("user-a", "2026-12");
    expect(view.month).toBe("2026-12");
    expect(view.insights).toEqual([]);
  });

  it("names the largest category with its share of confirmed spending", async () => {
    seedTxn({ category: "Housing", amountPaise: 150000, date: "2026-12-01" });
    seedTxn({ category: "Groceries", amountPaise: 50000, date: "2026-12-02" });

    const view = await getInsights("user-a", "2026-12");
    const largest = findInsight(view.insights, "largest-category");
    expect(largest?.amountPaise).toBe(150000);
    expect(largest?.message).toContain("Housing");
    // 150000 of 200000 confirmed spending.
    expect(largest?.message).toContain("75%");
    expect(largest?.isEstimate).toBe(false);
  });

  it("speaks about subscriptions only when that category was charged", async () => {
    seedTxn({ category: "Entertainment", amountPaise: 90000, date: "2026-12-03" });
    expect(await insightKeys()).not.toContain("recurring-subscriptions");

    seedTxn({ category: "Subscriptions", amountPaise: 45000, date: "2026-12-04" });
    const view = await getInsights("user-a", "2026-12");
    const subs = findInsight(view.insights, "recurring-subscriptions");
    expect(subs?.amountPaise).toBe(45000);
    expect(subs?.tone).toBe("warning");
  });

  it("reports each over-budget category with the amount past its limit", async () => {
    seedBudget("Housing", 100000);
    seedBudget("Groceries", 100000);
    seedTxn({ category: "Housing", amountPaise: 150000, date: "2026-12-01" });
    seedTxn({ category: "Groceries", amountPaise: 60000, date: "2026-12-02" });

    const view = await getInsights("user-a", "2026-12");
    expect(keysOf(view.insights)).toContain("over-budget-Housing");
    expect(keysOf(view.insights)).not.toContain("over-budget-Groceries");
    expect(findInsight(view.insights, "over-budget-Housing")?.amountPaise).toBe(50000);
  });

  it("leaves out money-left-over when the month is in the red", async () => {
    seedTxn({ type: "INCOME", category: "Salary", amountPaise: 300000, date: "2026-12-01" });
    seedTxn({ amountPaise: 400000, date: "2026-12-02" });

    const view = await getInsights("user-a", "2026-12");
    expect(keysOf(view.insights)).toContain("spending-above-income");
    expect(keysOf(view.insights)).not.toContain("money-left-over");
    const above = findInsight(view.insights, "spending-above-income");
    expect(above?.amountPaise).toBe(100000);
    expect(above?.isEstimate).toBe(false);
  });

  it("flags money left over and labels it an estimate when income is one", async () => {
    seedProfile("user-a", 500000, 300000);

    const view = await getInsights("user-a", "2026-12");
    const left = findInsight(view.insights, "money-left-over");
    expect(left?.amountPaise).toBe(200000);
    expect(left?.tone).toBe("income");
    expect(left?.isEstimate).toBe(true);
  });

  it("keeps one user's insights out of another's", async () => {
    seedBudget("Housing", 100000, "user-b");
    seedTxn({ userId: "user-b", category: "Housing", amountPaise: 150000, date: "2026-12-01" });

    expect(await insightKeys()).toEqual([]);
    const theirs = await getInsights("user-b", "2026-12");
    expect(keysOf(theirs.insights)).toContain("over-budget-Housing");
  });
});

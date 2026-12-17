import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { getStatistics } from "../src/services/statistics.service.js";

type SeedTxn = {
  userId?: string;
  type?: string;
  category?: string;
  amountPaise: number;
  date: string;
  status?: string;
};

function seedTxn({
  userId = "user-a",
  type = "EXPENSE",
  category = "Groceries",
  amountPaise,
  date,
  status = "CONFIRMED",
}: SeedTxn) {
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

function seedProfile(userId: string, incomePaise: number, expensePaise: number) {
  db.financialProfile.push({
    id: `fp-${userId}`,
    userId,
    monthlyIncomePaise: incomePaise,
    monthlyExpensePaise: expensePaise,
  });
}

beforeEach(resetDb);

describe("getStatistics", () => {
  it("labels the month's totals from confirmed rows first", async () => {
    seedTxn({ type: "INCOME", category: "Salary", amountPaise: 600000, date: "2026-12-01" });
    seedTxn({ amountPaise: 250000, date: "2026-12-05" });

    const stats = await getStatistics("user-a", "2026-12");
    expect(stats.month).toBe("2026-12");
    expect(stats.incomePaise).toBe(600000);
    expect(stats.expensePaise).toBe(250000);
    expect(stats.incomeIsEstimate).toBe(false);
    expect(stats.expenseIsEstimate).toBe(false);
    expect(stats.topCategories).toEqual([
      { category: "Groceries", spentPaise: 250000, sharePct: 100 },
    ]);
  });

  it("carries the estimate flags when the month has no confirmed rows", async () => {
    seedProfile("user-a", 500000, 300000);

    const stats = await getStatistics("user-a", "2026-12");
    expect(stats.incomePaise).toBe(500000);
    expect(stats.expensePaise).toBe(300000);
    expect(stats.incomeIsEstimate).toBe(true);
    expect(stats.expenseIsEstimate).toBe(true);
    expect(stats.topCategories).toEqual([]);
  });

  it("ranks categories with their share of confirmed spending", async () => {
    seedTxn({ category: "Housing", amountPaise: 150000, date: "2026-12-01" });
    seedTxn({ category: "Groceries", amountPaise: 50000, date: "2026-12-02" });
    seedTxn({ category: "Transportation", amountPaise: 4000, date: "2026-12-03" });

    const stats = await getStatistics("user-a", "2026-12");
    // Shares are rounded server-side: 150000/204000 -> 74%, etc.
    expect(stats.topCategories).toEqual([
      { category: "Housing", spentPaise: 150000, sharePct: 74 },
      { category: "Groceries", spentPaise: 50000, sharePct: 25 },
      { category: "Transportation", spentPaise: 4000, sharePct: 2 },
    ]);
  });

  it("builds history from months with data, oldest first", async () => {
    seedTxn({ amountPaise: 100000, date: "2026-10-10" });
    seedTxn({ type: "INCOME", category: "Salary", amountPaise: 600000, date: "2026-12-01" });
    seedTxn({ amountPaise: 40000, date: "2026-12-15" });
    seedTxn({ amountPaise: 70000, date: "2026-09-05" });
    // A quiet month (November) has no point at all.
    seedTxn({ amountPaise: 99999, date: "2026-10-20", status: "PENDING" });

    const stats = await getStatistics("user-a", "2026-12");
    expect(stats.history).toEqual([
      { month: "2026-09", incomePaise: 0, expensePaise: 70000 },
      { month: "2026-10", incomePaise: 0, expensePaise: 100000 },
      { month: "2026-12", incomePaise: 600000, expensePaise: 40000 },
    ]);
  });

  it("looks back six months and not a day further", async () => {
    seedTxn({ amountPaise: 50000, date: "2026-07-01" }); // inside the window
    seedTxn({ amountPaise: 60000, date: "2026-06-30" }); // the month before it

    const stats = await getStatistics("user-a", "2026-12");
    expect(stats.history).toEqual([{ month: "2026-07", incomePaise: 0, expensePaise: 50000 }]);
  });

  it("keeps one user's history out of another's", async () => {
    seedTxn({ userId: "user-b", amountPaise: 800000, date: "2026-12-05" });

    const mine = await getStatistics("user-a", "2026-12");
    const theirs = await getStatistics("user-b", "2026-12");
    expect(mine.history).toEqual([]);
    expect(mine.expensePaise).toBe(0);
    expect(theirs.history).toEqual([
      { month: "2026-12", incomePaise: 0, expensePaise: 800000 },
    ]);
  });

  it("returns empty history for a brand new user", async () => {
    const stats = await getStatistics("user-a", "2026-12");
    expect(stats.history).toEqual([]);
    expect(stats.incomePaise).toBe(0);
    expect(stats.expensePaise).toBe(0);
    expect(stats.availableBalanceIsEstimate).toBe(false);
  });
});

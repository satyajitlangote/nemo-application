import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { HttpError } from "../src/lib/http-error.js";
import { loadSampleData } from "../src/services/demo.service.js";
import {
  SAMPLE_BUDGETS,
  SAMPLE_GOALS,
  SAMPLE_INCOME_SOURCES,
  SAMPLE_TRANSACTIONS,
  sampleDate,
} from "../src/services/demo-data.js";

function seedUser(id: string, email: string): void {
  db.user.push({
    id,
    name: "Demo Dana",
    email,
    passwordHash: "not-checked-here",
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

beforeEach(() => {
  resetDb();
  seedUser("user-1", "demo@nemo.test");
});

async function expectHttpError(promise: Promise<unknown>, status: number): Promise<void> {
  const failure = await promise.then(
    () => null,
    (error: unknown) => error,
  );
  expect(failure).toBeInstanceOf(HttpError);
  expect((failure as HttpError).status).toBe(status);
}

describe("loadSampleData", () => {
  it("refuses a non-demo account with 403 and writes nothing", async () => {
    seedUser("user-2", "sam@example.com");

    await expectHttpError(loadSampleData("user-2"), 403);
    expect(db.transaction).toHaveLength(0);
    expect(db.financialProfile).toHaveLength(0);
  });

  it("answers 404 when the account is already gone", async () => {
    await expectHttpError(loadSampleData("missing"), 404);
  });

  it("fills an empty account with the whole sample set", async () => {
    const counts = await loadSampleData("user-1");

    expect(counts).toEqual({
      incomeSources: SAMPLE_INCOME_SOURCES.length,
      transactions: SAMPLE_TRANSACTIONS.length,
      budgets: SAMPLE_BUDGETS.length,
      goals: SAMPLE_GOALS.length,
      contributions: SAMPLE_GOALS.length,
    });
    expect(db.financialProfile).toHaveLength(1);
    expect(db.financialProfile[0]?.monthlyIncomePaise).toBe(10_000_000);
    expect(db.financialProfile[0]?.monthlyExpensePaise).toBe(6_500_000);
  });

  it("replaces earlier data instead of stacking a second copy", async () => {
    await loadSampleData("user-1");
    await loadSampleData("user-1");

    expect(db.transaction).toHaveLength(SAMPLE_TRANSACTIONS.length);
    expect(db.incomeSource).toHaveLength(SAMPLE_INCOME_SOURCES.length);
    expect(db.budget).toHaveLength(SAMPLE_BUDGETS.length);
    expect(db.savingsGoal).toHaveLength(SAMPLE_GOALS.length);
    expect(db.savingsContribution).toHaveLength(SAMPLE_GOALS.length);
  });

  it("never dates a sample transaction in the future", async () => {
    await loadSampleData("user-1");

    const now = Date.now();
    for (const row of db.transaction) {
      expect((row.occurredOn as Date).getTime()).toBeLessThanOrEqual(now);
    }
  });

  it("leaves another account's rows untouched", async () => {
    db.transaction.push({
      id: "t-other",
      userId: "user-2",
      type: "EXPENSE",
      category: "Other",
      amountPaise: 100,
      occurredOn: new Date(),
      status: "CONFIRMED",
    });

    await loadSampleData("user-1");

    expect(db.transaction.filter((row) => row.userId === "user-2")).toHaveLength(1);
    expect(db.transaction.filter((row) => row.userId === "user-1")).toHaveLength(
      SAMPLE_TRANSACTIONS.length,
    );
  });
});

describe("sampleDate", () => {
  it("clamps a late-month day to today", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-05T12:00:00Z"));
    const date = sampleDate(31);
    vi.useRealTimers();

    expect(date.toISOString().slice(0, 10)).toBe("2026-01-05");
  });

  it("keeps an early month day as it is", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-20T12:00:00Z"));
    const date = sampleDate(7);
    vi.useRealTimers();

    expect(date.toISOString().slice(0, 10)).toBe("2026-01-07");
  });
});

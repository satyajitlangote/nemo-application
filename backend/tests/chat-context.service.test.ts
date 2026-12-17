import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { currentUtcMonth } from "../src/lib/month.js";
import {
  buildChatContext,
  suggestQuestions,
  type ChatContext,
} from "../src/services/chat-context.service.js";
import { db, resetDb } from "./helpers/mock-db.js";

const month = currentUtcMonth();
const day = (number: number) => `${month}-${String(number).padStart(2, "0")}`;

function seedTransaction(userId: string, overrides: Partial<Record<string, unknown>> = {}) {
  db.transaction.push({
    id: `t-${db.transaction.length + 1}`,
    userId,
    type: "EXPENSE",
    category: "Groceries",
    amountPaise: 50_000,
    note: null,
    occurredOn: new Date(`${day(5)}T00:00:00Z`),
    status: "CONFIRMED",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });
}

function seedProfile(userId: string) {
  db.financialProfile.push({
    id: `f-${db.financialProfile.length + 1}`,
    userId,
    currency: "INR",
    monthlyIncomePaise: 5_000_000,
    monthlyExpensePaise: 3_000_000,
    incomeFrequency: "MONTHLY",
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

function emptyContext(): ChatContext {
  return {
    month,
    profile: null,
    totals: {
      month,
      incomePaise: 0,
      expensePaise: 0,
      goalContributionPaise: 0,
      availableBalancePaise: 0,
      incomeIsEstimate: false,
      expenseIsEstimate: false,
      availableBalanceIsEstimate: false,
      byCategory: [],
    },
    budgets: [],
    goals: [],
    transactions: [],
  };
}

beforeEach(resetDb);

describe("buildChatContext", () => {
  it("brings the profile, totals, budgets and goals for the current month", async () => {
    seedProfile("user-a");
    db.budget.push({
      id: "b-1",
      userId: "user-a",
      category: "Groceries",
      limitPaise: 100_000,
      month,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    db.savingsGoal.push({
      id: "g-1",
      userId: "user-a",
      name: "Trip",
      targetPaise: 1_000_000,
      monthlyContributionPaise: 50_000,
      targetMonth: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    seedTransaction("user-a");

    const context = await buildChatContext("user-a", "How am I doing?");

    expect(context.month).toBe(month);
    expect(context.profile).toEqual({
      monthlyIncomePaise: 5_000_000,
      monthlyExpensePaise: 3_000_000,
      incomeFrequency: "MONTHLY",
    });
    expect(context.totals.incomePaise).toBe(5_000_000);
    expect(context.totals.incomeIsEstimate).toBe(true);
    expect(context.totals.expensePaise).toBe(50_000);
    expect(context.totals.availableBalancePaise).toBe(4_950_000);
    expect(context.budgets[0]).toMatchObject({ category: "Groceries", spentPaise: 50_000 });
    expect(context.goals[0]).toMatchObject({ name: "Trip", contributedPaise: 0 });
  });

  it("never mixes in another user's data", async () => {
    seedProfile("user-b");
    seedTransaction("user-b", { note: "Their groceries" });

    const context = await buildChatContext("user-a", "groceries");

    expect(context.profile).toBeNull();
    expect(context.transactions).toHaveLength(0);
    expect(context.totals.incomePaise).toBe(0);
  });

  it("searches transactions for the word the question is about", async () => {
    seedTransaction("user-a", { category: "Groceries", note: "Reliance Fresh" });
    seedTransaction("user-a", {
      id: "t-uber",
      category: "Transportation",
      amountPaise: 20_000,
      note: "Uber to airport",
      occurredOn: new Date(`${day(6)}T00:00:00Z`),
    });

    const context = await buildChatContext("user-a", "What did I spend on groceries?");

    expect(context.transactions).toHaveLength(1);
    expect(context.transactions[0]?.category).toBe("Groceries");
  });

  it("falls back to the latest transactions when no word matches", async () => {
    seedTransaction("user-a", { note: "Reliance Fresh" });
    seedTransaction("user-a", {
      id: "t-uber",
      category: "Transportation",
      note: "Uber to airport",
      occurredOn: new Date(`${day(6)}T00:00:00Z`),
    });

    const context = await buildChatContext("user-a", "How is the weather over there?");

    expect(context.transactions).toHaveLength(2);
  });

  it("reads a question made only of filler words as a request for the latest rows", async () => {
    seedTransaction("user-a");

    const context = await buildChatContext("user-a", "How much did I spend this month?");

    expect(context.transactions).toHaveLength(1);
  });
});

describe("suggestQuestions", () => {
  it("always ends with the two questions every month can answer", () => {
    expect(suggestQuestions(emptyContext())).toEqual([
      "How do I start tracking my spending?",
      "How much is left this month?",
      "Where did I spend the most?",
    ]);
  });

  it("puts a strained budget, an open goal and an estimate first", () => {
    const context = emptyContext();
    context.totals.incomePaise = 100;
    context.totals.incomeIsEstimate = true;
    context.budgets = [
      {
        id: "b-1",
        category: "Groceries",
        limitPaise: 100,
        spentPaise: 90,
        remainingPaise: 10,
        progress: 0.9,
        status: "WARNING",
      },
    ];
    context.goals = [
      {
        id: "g-1",
        name: "Trip",
        targetPaise: 100,
        monthlyContributionPaise: null,
        contributedPaise: 0,
        progress: 0,
        completed: false,
      },
    ];

    expect(suggestQuestions(context)).toEqual([
      "How am I doing on Groceries?",
      "Am I on track for Trip?",
      "Is my income estimate right?",
      "How much is left this month?",
    ]);
  });
});

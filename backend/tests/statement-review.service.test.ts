import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { confirmStatement, summarizeStatement } from "../src/services/statement-review.service.js";
import { createTransaction, listTransactions } from "../src/services/transaction.service.js";
import type { StatementRowInput } from "../src/validation/statement.schema.js";
import { resetDb } from "./helpers/mock-db.js";

const rows: StatementRowInput[] = [
  { date: "2026-12-01", description: "Rent", amount: 12500, type: "EXPENSE", category: "Housing" },
  { date: "2026-12-05", description: "Salary", amount: 55000, type: "INCOME", category: "Salary" },
  {
    date: "2026-12-01",
    description: "Rent again",
    amount: 12500,
    type: "EXPENSE",
    category: "Housing",
  },
];

function query() {
  return { page: 1, pageSize: 10 };
}

beforeEach(resetDb);

describe("summarizeStatement", () => {
  it("computes totals in paise on the server from the rows as sent", async () => {
    const summary = await summarizeStatement("user-a", rows);
    expect(summary.totals).toEqual({
      count: 3,
      incomePaise: 5_500_000,
      expensePaise: 2_500_000,
      duplicateCount: 0,
    });
  });

  it("flags rows matching something already saved, index by index", async () => {
    await createTransaction("user-a", {
      amount: 12500,
      category: "Housing",
      date: "2026-12-01",
      description: "first import",
    });

    const summary = await summarizeStatement("user-a", rows);
    expect(summary.duplicates).toEqual([true, false, true]);
    expect(summary.totals.duplicateCount).toBe(2);
  });

  it("ignores another user's identical rows", async () => {
    await createTransaction("user-b", { amount: 12500, category: "Housing", date: "2026-12-01" });

    const summary = await summarizeStatement("user-a", rows);
    expect(summary.duplicates).toEqual([false, false, false]);
  });

  it("answers with zeroes for an empty list, never null", async () => {
    const summary = await summarizeStatement("user-a", []);
    expect(summary).toEqual({
      duplicates: [],
      totals: { count: 0, incomePaise: 0, expensePaise: 0, duplicateCount: 0 },
    });
  });
});

describe("confirmStatement", () => {
  it("creates expense and income rows with whole paise", async () => {
    const result = await confirmStatement("user-a", rows);
    expect(result.created).toBe(3);

    const page = await listTransactions("user-a", query());
    expect(page.total).toBe(3);
    const income = page.items.find((item) => item.type === "INCOME");
    expect(income?.amountPaise).toBe(5_500_000);
    expect(income?.category).toBe("Salary");
    expect(income?.occurredOn).toBe("2026-12-05");
    expect(income?.status).toBe("CONFIRMED");
  });

  it("stores a blank description as null, never an empty string", async () => {
    const blankNote: StatementRowInput = {
      date: "2026-12-01",
      description: "",
      amount: 12500,
      type: "EXPENSE",
      category: "Housing",
    };
    await confirmStatement("user-a", [blankNote]);
    const page = await listTransactions("user-a", query());
    expect(page.items[0]?.note).toBeNull();
  });

  it("writes only under the caller's id", async () => {
    await confirmStatement("user-a", rows);
    const theirs = await listTransactions("user-b", query());
    expect(theirs.total).toBe(0);
  });
});

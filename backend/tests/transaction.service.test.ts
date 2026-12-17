import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import {
  createTransaction,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from "../src/services/transaction.service.js";
import type { CreateTransactionInput, ListQuery } from "../src/validation/transaction.schema.js";

function query(overrides: Partial<ListQuery> = {}): ListQuery {
  return { page: 1, pageSize: 20, ...overrides };
}

async function seedExpense(userId: string, overrides: Partial<CreateTransactionInput> = {}) {
  return createTransaction(userId, {
    amount: 100,
    category: "Groceries",
    date: "2026-12-10",
    description: "Weekly shop",
    ...overrides,
  });
}

beforeEach(resetDb);

describe("createTransaction", () => {
  it("converts rupees to paise and stores the date", async () => {
    const created = await createTransaction("user-a", {
      amount: 1250.5,
      category: "Housing",
      date: "2026-12-16",
      description: "Rent",
    });

    expect(created.amountPaise).toBe(125050);
    expect(created.occurredOn).toBe("2026-12-16");
    expect(created.type).toBe("EXPENSE");
    expect(created.status).toBe("CONFIRMED");
  });

  it("stores a blank description as null, never an empty string", async () => {
    const created = await createTransaction("user-a", {
      amount: 10,
      category: "Other",
      date: "2026-12-16",
      description: "",
    });

    expect(created.note).toBeNull();
  });
});

describe("listTransactions", () => {
  beforeEach(async () => {
    await seedExpense("user-a", { category: "Housing", date: "2026-12-01", description: "Rent" });
    await seedExpense("user-a", { category: "Groceries", date: "2026-12-05" });
    await seedExpense("user-a", { category: "Utilities", date: "2026-11-20", description: "Power bill" });
    await seedExpense("user-b", { category: "Housing", date: "2026-12-02" });
  });

  it("returns only the caller's rows, newest date first", async () => {
    const page = await listTransactions("user-a", query());
    expect(page.total).toBe(3);
    expect(page.items.map((item) => item.category)).toEqual(["Groceries", "Housing", "Utilities"]);
  });

  it("filters by category and by date period", async () => {
    const housing = await listTransactions("user-a", query({ category: "Housing" }));
    expect(housing.items.map((item) => item.category)).toEqual(["Housing"]);

    const december = await listTransactions(
      "user-a",
      query({ from: "2026-12-01", to: "2026-12-31" }),
    );
    expect(december.total).toBe(2);
    expect(december.items.every((item) => item.occurredOn >= "2026-12-01")).toBe(true);
  });

  it("searches description and category, case-insensitively", async () => {
    const byNote = await listTransactions("user-a", query({ q: "power" }));
    expect(byNote.items.map((item) => item.category)).toEqual(["Utilities"]);

    const byCategory = await listTransactions("user-a", query({ q: "hous" }));
    expect(byCategory.total).toBe(1);
  });

  it("paginates with a truthful total and hasMore", async () => {
    const first = await listTransactions("user-a", query({ pageSize: 2 }));
    expect(first.items).toHaveLength(2);
    expect(first.total).toBe(3);
    expect(first.hasMore).toBe(true);

    const second = await listTransactions("user-a", query({ page: 2, pageSize: 2 }));
    expect(second.items).toHaveLength(1);
    expect(second.hasMore).toBe(false);
  });

  it("never leaks another user's rows, whatever the filters say", async () => {
    const theirs = await listTransactions("user-b", query({ category: "Housing" }));
    expect(theirs.total).toBe(1);

    // user-a also has a Housing row; the search must not merge the two.
    const mine = await listTransactions("user-a", query({ q: "Rent" }));
    expect(mine.total).toBe(1);
    expect(mine.items[0]?.occurredOn).toBe("2026-12-01");

    const empty = await listTransactions("user-c", query());
    expect(empty.total).toBe(0);
    expect(empty.items).toEqual([]);
  });
});

describe("updateTransaction", () => {
  it("edits the amount in rupees and re-reads as paise", async () => {
    const created = await seedExpense("user-a");
    const updated = await updateTransaction("user-a", created.id, { amount: 250 });

    expect(updated?.amountPaise).toBe(25000);
    expect(updated?.category).toBe("Groceries");
  });

  it("clears a description back to null", async () => {
    const created = await seedExpense("user-a");
    const updated = await updateTransaction("user-a", created.id, { description: "" });
    expect(updated?.note).toBeNull();
  });

  it("returns null for an id that is not the caller's", async () => {
    const created = await seedExpense("user-a");
    await expect(updateTransaction("user-b", created.id, { amount: 1 })).resolves.toBeNull();

    const untouched = await listTransactions("user-a", query());
    expect(untouched.items[0]?.amountPaise).toBe(10000);
  });
});

describe("deleteTransaction", () => {
  it("removes the caller's row only", async () => {
    const created = await seedExpense("user-a");
    await expect(deleteTransaction("user-a", created.id)).resolves.toBe(true);
    await expect(deleteTransaction("user-a", created.id)).resolves.toBe(false);
    expect((await listTransactions("user-a", query())).total).toBe(0);
  });

  it("refuses to delete another user's row", async () => {
    const created = await seedExpense("user-a");
    await expect(deleteTransaction("user-b", created.id)).resolves.toBe(false);
    expect((await listTransactions("user-a", query())).total).toBe(1);
    expect(db.transaction).toHaveLength(1);
  });
});

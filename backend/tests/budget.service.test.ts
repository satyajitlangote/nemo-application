import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { createBudget, deleteBudget, updateBudget } from "../src/services/budget.service.js";

function seedBudget(category: string, limitPaise: number, month = "2026-12", userId = "user-a") {
  const id = `b-${db.budget.length + 1}`;
  db.budget.push({
    id,
    userId,
    category,
    limitPaise,
    month,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return id;
}

beforeEach(resetDb);

describe("createBudget", () => {
  it("stores rupees as paise in the current month when none is given", async () => {
    const result = await createBudget("user-a", { category: "Groceries", limit: 500 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.budget.limitPaise).toBe(50_000);
    expect(result.budget.category).toBe("Groceries");
    expect(result.budget.month).toMatch(/^\d{4}-\d{2}$/);
  });

  it("refuses a second budget for the same category and month", async () => {
    seedBudget("Groceries", 10_000);

    const result = await createBudget("user-a", { category: "Groceries", limit: 200 });

    expect(result).toEqual({ ok: false, reason: "conflict" });
  });

  it("allows the same category in a different month and a different user", async () => {
    seedBudget("Groceries", 10_000, "2026-12");
    seedBudget("Groceries", 10_000, "2026-12", "user-b");

    const nextMonth = await createBudget("user-a", { category: "Groceries", limit: 200, month: "2027-01" });
    const otherUser = await createBudget("user-b", { category: "Housing", limit: 300 });

    expect(nextMonth.ok).toBe(true);
    expect(otherUser.ok).toBe(true);
  });

  it("accepts a zero limit", async () => {
    const result = await createBudget("user-a", { category: "Shopping", limit: 0 });

    expect(result.ok).toBe(true);
    if (result.ok) expect(result.budget.limitPaise).toBe(0);
  });
});

describe("updateBudget", () => {
  it("changes only the fields it is given", async () => {
    const id = seedBudget("Groceries", 10_000);

    const result = await updateBudget("user-a", id, { limit: 250 });

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.budget.limitPaise).toBe(25_000);
    expect(result.budget.category).toBe("Groceries");
    expect(result.budget.month).toBe("2026-12");
  });

  it("returns not_found for a budget that is not the caller's", async () => {
    const id = seedBudget("Groceries", 10_000, "2026-12", "user-b");

    expect(await updateBudget("user-a", id, { limit: 1 })).toEqual({ ok: false, reason: "not_found" });
    expect(await deleteBudget("user-a", id)).toBe(false);
  });

  it("refuses to move onto a category and month that already has a budget", async () => {
    seedBudget("Groceries", 10_000);
    const id = seedBudget("Housing", 20_000);

    const result = await updateBudget("user-a", id, { category: "Groceries" });

    expect(result).toEqual({ ok: false, reason: "conflict" });
    const housing = await updateBudget("user-a", id, { category: "Utilities" });
    expect(housing.ok).toBe(true);
  });
});

describe("deleteBudget", () => {
  it("removes a budget the caller owns", async () => {
    const id = seedBudget("Groceries", 10_000);

    expect(await deleteBudget("user-a", id)).toBe(true);
    expect(db.budget).toHaveLength(0);
  });
});

import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { currentUtcMonth } from "../lib/month.js";
import { rupeesToPaise } from "./money.service.js";
import type { CreateBudgetInput, UpdateBudgetInput } from "../validation/budget.schema.js";

export type BudgetDto = {
  id: string;
  category: string;
  limitPaise: number;
  /** "YYYY-MM" the budget belongs to. */
  month: string;
};

type Row = {
  id: string;
  category: string;
  limitPaise: number;
  month: string;
};

function toDto(row: Row): BudgetDto {
  return { id: row.id, category: row.category, limitPaise: row.limitPaise, month: row.month };
}

/**
 * A write either lands, hits the one-budget-per-category-per-month rule, or
 * addresses a row that is not the caller's. Callers map each case to a status.
 */
export type BudgetWriteResult =
  | { ok: true; budget: BudgetDto }
  | { ok: false; reason: "conflict" | "not_found" };

async function findConflict(
  userId: string,
  category: string,
  month: string,
): Promise<boolean> {
  const existing = await prisma.budget.findFirst({ where: { userId, category, month } });
  return existing !== null;
}

export async function createBudget(
  userId: string,
  input: CreateBudgetInput,
): Promise<BudgetWriteResult> {
  const month = input.month ?? currentUtcMonth();
  if (await findConflict(userId, input.category, month)) {
    return { ok: false, reason: "conflict" };
  }
  const row = await prisma.budget.create({
    data: { userId, category: input.category, limitPaise: rupeesToPaise(input.limit), month },
  });
  return { ok: true, budget: toDto(row) };
}

export async function updateBudget(
  userId: string,
  id: string,
  input: UpdateBudgetInput,
): Promise<BudgetWriteResult> {
  const existing = await prisma.budget.findFirst({ where: { id, userId } });
  if (!existing) return { ok: false, reason: "not_found" };

  const category = input.category ?? existing.category;
  const month = input.month ?? existing.month;
  // Moving a budget onto a category+month that already has one breaks the
  // uniqueness rule, so check before writing.
  if ((category !== existing.category || month !== existing.month) &&
      await findConflict(userId, category, month)) {
    return { ok: false, reason: "conflict" };
  }

  const data: Prisma.BudgetUpdateInput = {};
  if (input.category !== undefined) data.category = input.category;
  if (input.limit !== undefined) data.limitPaise = rupeesToPaise(input.limit);
  if (input.month !== undefined) data.month = input.month;

  if (Object.keys(data).length === 0) return { ok: true, budget: toDto(existing) };
  const row = await prisma.budget.update({ where: { id: existing.id }, data });
  return { ok: true, budget: toDto(row) };
}

export async function deleteBudget(userId: string, id: string): Promise<boolean> {
  const { count } = await prisma.budget.deleteMany({ where: { id, userId } });
  return count === 1;
}

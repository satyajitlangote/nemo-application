import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { rupeesToPaise } from "./money.service.js";
import type {
  CreateTransactionInput,
  ListQuery,
  UpdateTransactionInput,
} from "../validation/transaction.schema.js";

export type TransactionDto = {
  id: string;
  type: string;
  category: string;
  amountPaise: number;
  note: string | null;
  /** YYYY-MM-DD, the same shape the create endpoint accepts. */
  occurredOn: string;
  status: string;
};

export type TransactionPage = {
  items: TransactionDto[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
};

type Row = {
  id: string;
  type: string;
  category: string;
  amountPaise: number;
  note: string | null;
  occurredOn: Date;
  status: string;
};

function toDto(row: Row): TransactionDto {
  return {
    id: row.id,
    type: row.type,
    category: row.category,
    amountPaise: row.amountPaise,
    note: row.note,
    occurredOn: row.occurredOn.toISOString().slice(0, 10),
    status: row.status,
  };
}

/** Every filter is ANDed onto the owner id, so a list is always the caller's. */
function buildWhere(userId: string, query: ListQuery): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = { userId };
  if (query.type) where.type = query.type;
  if (query.category) where.category = query.category;

  if (query.from || query.to) {
    where.occurredOn = {};
    if (query.from) where.occurredOn.gte = new Date(`${query.from}T00:00:00Z`);
    if (query.to) where.occurredOn.lte = new Date(`${query.to}T23:59:59.999Z`);
  }

  if (query.q) {
    where.OR = [
      { note: { contains: query.q, mode: "insensitive" } },
      { category: { contains: query.q, mode: "insensitive" } },
    ];
  }

  return where;
}

export async function listTransactions(userId: string, query: ListQuery): Promise<TransactionPage> {
  const where = buildWhere(userId, query);
  const [total, rows] = await Promise.all([
    prisma.transaction.count({ where }),
    prisma.transaction.findMany({
      where,
      orderBy: [{ occurredOn: "desc" }, { createdAt: "desc" }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
  ]);

  return {
    items: rows.map(toDto),
    page: query.page,
    pageSize: query.pageSize,
    total,
    hasMore: query.page * query.pageSize < total,
  };
}

/** Expenses only: money in arrives as income sources, not rows. */
export async function createTransaction(
  userId: string,
  input: CreateTransactionInput,
): Promise<TransactionDto> {
  const row = await prisma.transaction.create({
    data: {
      userId,
      type: "EXPENSE",
      category: input.category,
      amountPaise: rupeesToPaise(input.amount),
      note: input.description || null,
      occurredOn: new Date(`${input.date}T00:00:00Z`),
    },
  });
  return toDto(row);
}

/** Null means "not yours or not there" - callers answer 404 either way. */
export async function updateTransaction(
  userId: string,
  id: string,
  input: UpdateTransactionInput,
): Promise<TransactionDto | null> {
  const existing = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!existing) return null;

  const data: Prisma.TransactionUpdateInput = {};
  if (input.amount !== undefined) data.amountPaise = rupeesToPaise(input.amount);
  if (input.category !== undefined) data.category = input.category;
  if (input.date !== undefined) data.occurredOn = new Date(`${input.date}T00:00:00Z`);
  // A cleared description is blank, and blank means unknown: null, not "".
  if (input.description !== undefined) data.note = input.description || null;

  const row = await prisma.transaction.update({ where: { id: existing.id }, data });
  return toDto(row);
}

export async function deleteTransaction(userId: string, id: string): Promise<boolean> {
  const { count } = await prisma.transaction.deleteMany({ where: { id, userId } });
  return count === 1;
}

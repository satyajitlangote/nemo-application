import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { type IncomeFrequency, rupeesToPaise, toMonthlyPaise } from "./money.service.js";
import type {
  CreateIncomeSourceInput,
  UpdateIncomeSourceInput,
} from "../validation/income-source.schema.js";

export type IncomeSourceDto = {
  id: string;
  name: string;
  amountPaise: number;
  frequency: IncomeFrequency;
  isPrimary: boolean;
  /** What this source contributes per month, already frequency-normalised. */
  monthlyPaise: number;
};

type Row = {
  id: string;
  name: string;
  amountPaise: number;
  frequency: string;
  isPrimary: boolean;
};

function toDto(row: Row): IncomeSourceDto {
  const frequency = row.frequency as IncomeFrequency;
  return {
    id: row.id,
    name: row.name,
    amountPaise: row.amountPaise,
    frequency,
    isPrimary: row.isPrimary,
    monthlyPaise: toMonthlyPaise(row.amountPaise, frequency),
  };
}

export async function listIncomeSources(userId: string): Promise<IncomeSourceDto[]> {
  const rows = await prisma.incomeSource.findMany({
    where: { userId },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }],
  });
  return rows.map(toDto);
}

/** Only one source can be primary, so claiming it demotes the current one. */
async function clearPrimary(tx: Prisma.TransactionClient, userId: string): Promise<void> {
  await tx.incomeSource.updateMany({
    where: { userId, isPrimary: true },
    data: { isPrimary: false },
  });
}

export async function createIncomeSource(
  userId: string,
  input: CreateIncomeSourceInput,
): Promise<IncomeSourceDto> {
  const row = await prisma.$transaction(async (tx) => {
    if (input.isPrimary) await clearPrimary(tx, userId);
    return tx.incomeSource.create({
      data: {
        userId,
        name: input.name,
        amountPaise: rupeesToPaise(input.amount),
        frequency: input.frequency,
        isPrimary: input.isPrimary ?? false,
      },
    });
  });
  return toDto(row);
}

/** Null means "not yours or not there" - callers answer 404 either way. */
export async function updateIncomeSource(
  userId: string,
  id: string,
  input: UpdateIncomeSourceInput,
): Promise<IncomeSourceDto | null> {
  const row = await prisma.$transaction(async (tx) => {
    const existing = await tx.incomeSource.findFirst({ where: { id, userId } });
    if (!existing) return null;

    const data: Prisma.IncomeSourceUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.amount !== undefined) data.amountPaise = rupeesToPaise(input.amount);
    if (input.frequency !== undefined) data.frequency = input.frequency;
    if (input.isPrimary === true) await clearPrimary(tx, userId);
    if (input.isPrimary !== undefined) data.isPrimary = input.isPrimary;

    return tx.incomeSource.update({ where: { id: existing.id }, data });
  });
  return row ? toDto(row) : null;
}

export async function deleteIncomeSource(userId: string, id: string): Promise<boolean> {
  const { count } = await prisma.incomeSource.deleteMany({ where: { id, userId } });
  return count === 1;
}

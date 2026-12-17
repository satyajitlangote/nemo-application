import { prisma } from "../lib/prisma.js";
import type { StatementRowInput } from "../validation/statement.schema.js";
import { rupeesToPaise } from "./money.service.js";
import { flagDuplicates } from "./duplicate.service.js";
import type { NormalizedRow } from "./statement-rows.service.js";

export type RowTotals = {
  count: number;
  incomePaise: number;
  expensePaise: number;
  duplicateCount: number;
};

export type StatementSummary = { duplicates: boolean[]; totals: RowTotals };

/** The review screen sends rupees; only this file turns them back into paise. */
function toNormalizedRow(row: StatementRowInput): NormalizedRow {
  return {
    date: row.date,
    description: row.description,
    amountPaise: rupeesToPaise(row.amount),
    type: row.type,
    category: row.category,
  };
}

function buildTotals(rows: NormalizedRow[], duplicates: boolean[]): RowTotals {
  let incomePaise = 0;
  let expensePaise = 0;
  let duplicateCount = 0;
  rows.forEach((row, index) => {
    if (row.type === "INCOME") incomePaise += row.amountPaise;
    else expensePaise += row.amountPaise;
    if (duplicates[index]) duplicateCount += 1;
  });
  return { count: rows.length, incomePaise, expensePaise, duplicateCount };
}

/** Recomputes totals and duplicate flags after every edit, on the server. */
export async function summarizeStatement(
  userId: string,
  rows: StatementRowInput[],
): Promise<StatementSummary> {
  const normalized = rows.map(toNormalizedRow);
  const duplicates = await flagDuplicates(userId, normalized);
  return { duplicates, totals: buildTotals(normalized, duplicates) };
}

/**
 * The only endpoint that creates rows from a statement: it runs after the
 * user confirmed the review, and writes income as well as expense rows.
 */
export async function confirmStatement(
  userId: string,
  rows: StatementRowInput[],
): Promise<{ created: number }> {
  const created = await prisma.$transaction(async (tx) => {
    let count = 0;
    for (const row of rows) {
      await tx.transaction.create({
        data: {
          userId,
          type: row.type,
          category: row.category,
          amountPaise: rupeesToPaise(row.amount),
          note: row.description || null,
          occurredOn: new Date(`${row.date}T00:00:00Z`),
        },
      });
      count += 1;
    }
    return count;
  });
  return { created };
}

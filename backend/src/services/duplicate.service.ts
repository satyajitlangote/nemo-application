import { prisma } from "../lib/prisma.js";
import type { NormalizedRow } from "./statement-rows.service.js";

// A likely duplicate is the same day, the same amount and the same
// direction as something already saved - the three facts a re-imported
// statement cannot avoid matching. The decision stays on the server.
type RowKey = string;

function duplicateKey(type: string, amountPaise: number, date: string): RowKey {
  return `${date}|${amountPaise}|${type}`;
}

function occurredOnKey(occurredOn: Date): string {
  return occurredOn.toISOString().slice(0, 10);
}

/** Every existing row inside the import's date span, as match keys. */
async function existingKeys(userId: string, rows: NormalizedRow[]): Promise<Set<RowKey>> {
  if (rows.length === 0) return new Set<RowKey>();
  const dates = rows.map((row) => row.date).sort();
  const existing = await prisma.transaction.findMany({
    where: {
      userId,
      occurredOn: {
        gte: new Date(`${dates[0]}T00:00:00Z`),
        lte: new Date(`${dates[dates.length - 1]}T23:59:59.999Z`),
      },
    },
  });
  return new Set(
    existing.map((row) => duplicateKey(row.type, row.amountPaise, occurredOnKey(row.occurredOn))),
  );
}

/** One boolean per row, index-aligned with the list the caller sent. */
export async function flagDuplicates(userId: string, rows: NormalizedRow[]): Promise<boolean[]> {
  const keys = await existingKeys(userId, rows);
  return rows.map((row) => keys.has(duplicateKey(row.type, row.amountPaise, row.date)));
}

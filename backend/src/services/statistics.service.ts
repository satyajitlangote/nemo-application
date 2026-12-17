// Month statistics for the charts: the totals the header shows, plus a
// history of the months that actually have confirmed activity. Quiet months
// are left out so the line chart only draws where there is data.

import { prisma } from "../lib/prisma.js";
import { sumPaise } from "./money.service.js";
import { getMonthSummary, monthRange, type CategorySpend, type MonthSummaryView } from "./summary.service.js";

export type HistoryPoint = {
  month: string;
  incomePaise: number;
  expensePaise: number;
};

/** A ranked category with its share of confirmed spending, from the server. */
export type CategoryShare = CategorySpend & { sharePct: number };

export type StatisticsView = Omit<MonthSummaryView, "byCategory"> & {
  /** Confirmed income and expense per month, oldest first; empty months skipped. */
  history: HistoryPoint[];
  /** Confirmed spending by category, biggest first, with its share in percent. */
  topCategories: CategoryShare[];
};

/** How many months back the income-vs-expense chart looks. */
const HISTORY_MONTHS = 6;

type HistoryRow = { type: string; amountPaise: number; occurredOn: Date };

/** "YYYY-MM" for a UTC instant, matching how months are stored. */
function monthKey(date: Date): string {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}`;
}

/** "YYYY-MM" shifted by delta months; -1 is the month before. */
function shiftMonth(month: string, delta: number): string {
  const parts = month.split("-");
  const index = Number(parts[0]) * 12 + Number(parts[1]) - 1 + delta;
  const monthNumber = String((index % 12) + 1).padStart(2, "0");
  return `${Math.floor(index / 12)}-${monthNumber}`;
}

/** Groups rows into one point per month, dropping months with no money. */
function groupHistory(rows: HistoryRow[]): HistoryPoint[] {
  const points = new Map<string, HistoryPoint>();
  for (const row of rows) {
    const key = monthKey(row.occurredOn);
    const point = points.get(key) ?? { month: key, incomePaise: 0, expensePaise: 0 };
    if (row.type === "INCOME") point.incomePaise += row.amountPaise;
    else point.expensePaise += row.amountPaise;
    points.set(key, point);
  }
  return [...points.values()]
    .filter((point) => point.incomePaise > 0 || point.expensePaise > 0)
    .sort((left, right) => left.month.localeCompare(right.month));
}

/** Confirmed activity for the requested month and the five months before it. */
async function historyFor(userId: string, month: string): Promise<HistoryPoint[]> {
  const start = monthRange(shiftMonth(month, -(HISTORY_MONTHS - 1))).start;
  const end = monthRange(month).end;
  const rows = await prisma.transaction.findMany({
    where: { userId, status: "CONFIRMED", occurredOn: { gte: start, lt: end } },
    select: { type: true, amountPaise: true, occurredOn: true },
  });
  return groupHistory(rows);
}

/** Confirmed spending by category with each one's share of the total. */
function shareCategories(byCategory: CategorySpend[]): CategoryShare[] {
  const confirmedExpensePaise = sumPaise(byCategory.map((item) => item.spentPaise));
  return byCategory.map((item) => ({
    ...item,
    sharePct:
      confirmedExpensePaise > 0
        ? Math.round((item.spentPaise / confirmedExpensePaise) * 100)
        : 0,
  }));
}

export async function getStatistics(userId: string, month: string): Promise<StatisticsView> {
  const [summary, history] = await Promise.all([
    getMonthSummary(userId, month),
    historyFor(userId, month),
  ]);
  const { byCategory, ...totals } = summary;
  return { ...totals, history, topCategories: shareCategories(byCategory) };
}

import { currentMonth, todayIso } from "../theme/format";

// The list filters the money screen offers. A period becomes the from/to
// dates the API expects; the server does the actual date comparison.

export const PERIOD_OPTIONS = ["All time", "This month", "Last month", "This year"] as const;

export type PeriodOption = (typeof PERIOD_OPTIONS)[number];

export type PeriodRange = { from?: string; to?: string };

export const PAGE_SIZE = 20;

function isoOf(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function lastMonthRange(): PeriodRange {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const end = new Date(now.getFullYear(), now.getMonth(), 0);
  return { from: isoOf(start), to: isoOf(end) };
}

export function periodToRange(period: PeriodOption): PeriodRange {
  const today = todayIso();
  if (period === "This month") return { from: `${currentMonth()}-01`, to: today };
  if (period === "Last month") return lastMonthRange();
  if (period === "This year") return { from: `${today.slice(0, 4)}-01-01`, to: today };
  return {};
}

/** True when any filter is narrowing the list (drives the empty copy). */
export function hasActiveFilters(search: string, category: string | null, period: PeriodOption): boolean {
  return search.trim() !== "" || category !== null || period !== "All time";
}

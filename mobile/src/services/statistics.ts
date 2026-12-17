import { apiRequest } from "./api";

// Month statistics for the charts. The API computes the totals, the estimate
// flags, the per-month history and each category's share; this file only
// moves them.

export type HistoryPoint = {
  month: string;
  incomePaise: number;
  expensePaise: number;
};

/** A ranked category with its share of confirmed spending, from the server. */
export type CategoryShare = {
  category: string;
  spentPaise: number;
  sharePct: number;
};

export type StatisticsView = {
  month: string;
  incomePaise: number;
  expensePaise: number;
  goalContributionPaise: number;
  availableBalancePaise: number;
  incomeIsEstimate: boolean;
  expenseIsEstimate: boolean;
  availableBalanceIsEstimate: boolean;
  /** Confirmed income and expense per month, oldest first; quiet months skipped. */
  history: HistoryPoint[];
  /** Confirmed spending by category, biggest first, with its share in percent. */
  topCategories: CategoryShare[];
};

export async function fetchStatistics(month: string): Promise<StatisticsView> {
  return apiRequest<StatisticsView>(`/api/statistics?month=${encodeURIComponent(month)}`);
}

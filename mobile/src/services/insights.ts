import { apiRequest } from "./api";

// Rules-based insights. The server decides which insights the data supports
// and computes every figure; this file only moves them.

export type InsightTone = "income" | "expense" | "warning" | "neutral";

export type Insight = {
  key: string;
  title: string;
  message: string;
  tone: InsightTone;
  /** Supporting figure in paise, formatted here; null when none fits. */
  amountPaise: number | null;
  /** True when the figure comes from an estimate rather than confirmed data. */
  isEstimate: boolean;
};

export type InsightsView = { month: string; insights: Insight[] };

export async function fetchInsights(month: string): Promise<InsightsView> {
  return apiRequest<InsightsView>(`/api/insights?month=${encodeURIComponent(month)}`);
}

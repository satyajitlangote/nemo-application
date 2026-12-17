// Rules-based insights for the dashboard. Each rule reads figures the API
// already computed and only speaks when the data supports it; the AI never
// writes these lines and never invents an amount.

import { sumPaise } from "./money.service.js";
import {
  getMonthSummary,
  listBudgets,
  type BudgetsView,
  type MonthSummaryView,
} from "./summary.service.js";

export type InsightTone = "income" | "expense" | "warning" | "neutral";

export type Insight = {
  /** Stable id so the list can key its rows. */
  key: string;
  title: string;
  message: string;
  tone: InsightTone;
  /** Supporting figure in paise, formatted by the app; null when none fits. */
  amountPaise: number | null;
  /** True when the figure comes from an estimate rather than confirmed data. */
  isEstimate: boolean;
};

export type InsightsView = { month: string; insights: Insight[] };

const SUBSCRIPTIONS_CATEGORY = "Subscriptions";

/** One insight per budget the month has actually gone past. */
function overBudgetInsights(budgets: BudgetsView): Insight[] {
  return budgets.budgets
    .filter((budget) => budget.status === "OVER" && budget.spentPaise > budget.limitPaise)
    .map((budget) => ({
      key: `over-budget-${budget.category}`,
      title: "Over budget",
      message: `${budget.category} has passed its limit this month.`,
      tone: "expense" as const,
      amountPaise: budget.spentPaise - budget.limitPaise,
      isEstimate: false,
    }));
}

/** Spending above income, and only when income is a known figure. */
function spendingAboveIncomeInsight(summary: MonthSummaryView): Insight | null {
  if (summary.incomePaise <= 0 || summary.expensePaise <= summary.incomePaise) return null;
  return {
    key: "spending-above-income",
    title: "Spending above income",
    message: "You have spent more than you earned this month.",
    tone: "expense",
    amountPaise: summary.expensePaise - summary.incomePaise,
    isEstimate: summary.incomeIsEstimate || summary.expenseIsEstimate,
  };
}

/** The biggest confirmed category, with its share of confirmed spending. */
function largestCategoryInsight(summary: MonthSummaryView): Insight | null {
  const largest = summary.byCategory[0];
  const confirmedExpensePaise = sumPaise(summary.byCategory.map((item) => item.spentPaise));
  if (!largest || confirmedExpensePaise <= 0) return null;
  const share = Math.round((largest.spentPaise / confirmedExpensePaise) * 100);
  return {
    key: "largest-category",
    title: "Biggest spend",
    message: `${largest.category} is your largest expense - ${share}% of your spending this month.`,
    tone: "neutral",
    amountPaise: largest.spentPaise,
    isEstimate: false,
  };
}

/** Subscription charges, only when that category has spending at all. */
function subscriptionsInsight(summary: MonthSummaryView): Insight | null {
  const subscription = summary.byCategory.find((item) => item.category === SUBSCRIPTIONS_CATEGORY);
  if (!subscription || subscription.spentPaise <= 0) return null;
  return {
    key: "recurring-subscriptions",
    title: "Recurring subscriptions",
    message: "Subscriptions were charged this month - review what you still use.",
    tone: "warning",
    amountPaise: subscription.spentPaise,
    isEstimate: false,
  };
}

/** Money spare after expenses and savings contributions. */
function moneyLeftOverInsight(summary: MonthSummaryView): Insight | null {
  if (summary.availableBalancePaise <= 0) return null;
  return {
    key: "money-left-over",
    title: "Money left over",
    message: "After expenses and savings contributions, you still have money spare.",
    tone: "income",
    amountPaise: summary.availableBalancePaise,
    isEstimate: summary.availableBalanceIsEstimate,
  };
}

/** The month's insights, most urgent first. Empty when nothing applies. */
export async function getInsights(userId: string, month: string): Promise<InsightsView> {
  const [summary, budgets] = await Promise.all([
    getMonthSummary(userId, month),
    listBudgets(userId, month),
  ]);
  const candidates = [
    ...overBudgetInsights(budgets),
    spendingAboveIncomeInsight(summary),
    largestCategoryInsight(summary),
    subscriptionsInsight(summary),
    moneyLeftOverInsight(summary),
  ];
  return {
    month,
    insights: candidates.filter((insight): insight is Insight => insight !== null),
  };
}

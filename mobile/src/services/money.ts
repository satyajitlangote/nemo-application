import { apiRequest } from "./api";

// Month-scoped reads for the dashboard and the budgets tab. All figures are
// integer paise computed by the backend; this file only moves them.

export type CategorySpend = { category: string; spentPaise: number };

export type MonthSummary = {
  month: string;
  incomePaise: number;
  expensePaise: number;
  goalContributionPaise: number;
  availableBalancePaise: number;
  incomeIsEstimate: boolean;
  expenseIsEstimate: boolean;
  availableBalanceIsEstimate: boolean;
  byCategory: CategorySpend[];
};

export type BudgetView = {
  id: string;
  category: string;
  limitPaise: number;
  spentPaise: number;
  remainingPaise: number;
  progress: number;
};

export type BudgetsView = {
  month: string;
  budgets: BudgetView[];
  totalLimitPaise: number;
  totalSpentPaise: number;
  totalRemainingPaise: number;
  progress: number;
};

export async function fetchMonthSummary(month: string): Promise<MonthSummary> {
  return apiRequest<MonthSummary>(`/api/summary?month=${encodeURIComponent(month)}`);
}

export async function fetchBudgets(month: string): Promise<BudgetsView> {
  return apiRequest<BudgetsView>(`/api/budgets?month=${encodeURIComponent(month)}`);
}

import { apiRequest } from "./api";

// Category budgets for one month. The API computes spent, remaining,
// progress and the warning status; this file only moves the figures.

export type BudgetStatus = "OK" | "WARNING" | "OVER";

export type BudgetView = {
  id: string;
  category: string;
  limitPaise: number;
  spentPaise: number;
  /** limit - spent; negative once the month is over. */
  remainingPaise: number;
  /** spent / limit; null when the limit is zero and there is no ratio. */
  progress: number | null;
  /** OK, WARNING from 80% and OVER from 100% - decided by the server. */
  status: BudgetStatus;
};

export type BudgetsView = {
  month: string;
  budgets: BudgetView[];
  totalLimitPaise: number;
  totalSpentPaise: number;
  totalRemainingPaise: number;
  /** total spent / total limit; null when no limit is set. */
  progress: number | null;
  status: BudgetStatus;
};

export type BudgetInput = {
  category: string;
  /** Rupees; the API converts to paise. */
  limit: number;
  month?: string;
};

export async function fetchBudgets(month: string): Promise<BudgetsView> {
  return apiRequest<BudgetsView>(`/api/budgets?month=${encodeURIComponent(month)}`);
}

export async function createBudget(input: BudgetInput): Promise<BudgetView> {
  const result = await apiRequest<{ budget: BudgetView }>("/api/budgets", {
    method: "POST",
    body: input,
  });
  return result.budget;
}

export async function updateBudget(id: string, input: Partial<BudgetInput>): Promise<BudgetView> {
  const result = await apiRequest<{ budget: BudgetView }>(`/api/budgets/${id}`, {
    method: "PUT",
    body: input,
  });
  return result.budget;
}

export async function deleteBudget(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/budgets/${id}`, { method: "DELETE" });
}

import { formatInr } from "../theme/format";
import type { BudgetStatus, BudgetsView } from "./budgets";
import { sendSpendingAlert } from "./notifications";

// Module-level memory so every screen that refetches budgets shares one
// verdict: the first snapshot of a month only records where each budget
// stands (opening the app must not re-fire anything), and only a fresh
// transition into OVER sends an alert - once per budget per month.
const lastStatus = new Map<string, BudgetStatus>();
const alerted = new Set<string>();

export async function noteBudgetStatuses(view: BudgetsView | null): Promise<void> {
  if (!view) {
    return;
  }
  for (const budget of view.budgets) {
    const key = `${view.month}:${budget.id}`;
    const previous = lastStatus.get(key);
    lastStatus.set(key, budget.status);
    if (budget.status !== "OVER" || previous === undefined || alerted.has(key)) {
      continue;
    }
    alerted.add(key);
    await sendSpendingAlert(budget.category, formatInr(budget.limitPaise));
  }
}

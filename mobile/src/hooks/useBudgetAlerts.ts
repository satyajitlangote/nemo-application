import { useEffect } from "react";
import type { BudgetsView } from "../services/budgets";
import { noteBudgetStatuses } from "../services/budgetAlerts";
import { useNotificationSettings } from "./notification-settings-context";

/** Watches each budget snapshot for a fresh crossing of its limit. */
export function useBudgetAlerts(view: BudgetsView | null): void {
  const { settings } = useNotificationSettings();

  useEffect(() => {
    if (!settings.alert) {
      return;
    }
    noteBudgetStatuses(view).catch(() => undefined);
  }, [view, settings.alert]);
}

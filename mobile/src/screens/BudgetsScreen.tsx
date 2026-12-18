import { BlueHeader } from "../components/BlueHeader";
import { BudgetsBody } from "../components/money/BudgetsBody";
import { Screen } from "../components/Screen";
import { useAsync } from "../hooks/useAsync";
import { useDataVersion } from "../hooks/data-version-context";
import { useBudgetAlerts } from "../hooks/useBudgetAlerts";
import { TabScreenProps } from "../navigation/types";
import { fetchBudgets } from "../services/budgets";
import { currentMonth } from "../theme/format";

type Props = TabScreenProps<"Budgets">;

/** This month's budgets, straight from the API and refreshed on every change. */
export function BudgetsScreen({ navigation }: Props) {
  const { version } = useDataVersion();
  const { data, loading, error, reload } = useAsync(() => fetchBudgets(currentMonth()), [version]);
  useBudgetAlerts(data);

  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader title="Budgets" />
      <BudgetsBody
        view={data}
        loading={loading}
        error={error}
        onRetry={reload}
        onAddBudget={() => navigation.navigate("BudgetForm")}
        onEditBudget={(budget) => navigation.navigate("BudgetForm", { budget })}
      />
    </Screen>
  );
}

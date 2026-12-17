import { StyleSheet, View } from "react-native";
import { categoryColorFor, categoryIconFor } from "../../constants/categories";
import type { BudgetsView, BudgetView } from "../../services/budgets";
import { formatInrWhole, remainingLabel } from "../../theme/format";
import { spacing } from "../../theme/theme";
import { BudgetRow } from "../BudgetRow";
import { BudgetSummaryCard } from "./BudgetSummaryCard";
import { EmptyState } from "../EmptyState";
import { ErrorState } from "../ErrorState";
import { SectionHeader } from "../SectionHeader";
import { Skeleton } from "../Skeleton";

type BudgetsBodyProps = {
  view: BudgetsView | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onAddBudget: () => void;
  onEditBudget: (budget: BudgetView) => void;
};

/** Summary card plus category rows for the month's budgets. */
export function BudgetsBody({
  view,
  loading,
  error,
  onRetry,
  onAddBudget,
  onEditBudget,
}: BudgetsBodyProps) {
  if (error) {
    return (
      <ErrorState
        title="Couldn't load budgets"
        message={error}
        actionLabel="Try again"
        onAction={onRetry}
      />
    );
  }

  if (loading || !view) {
    return (
      <View style={styles.loading}>
        {[0, 1, 2].map((row) => (
          <Skeleton key={row} height={76} />
        ))}
      </View>
    );
  }

  if (view.budgets.length === 0) {
    return (
      <EmptyState
        icon="wallet-outline"
        title="No budgets yet"
        message="Set a limit per category and Nemo will track it for you."
        actionLabel="Add a budget"
        onAction={onAddBudget}
      />
    );
  }

  return (
    <>
      <BudgetSummaryCard view={view} />

      <View style={styles.list}>
        <SectionHeader title="Categories" actionLabel="Add budget" onAction={onAddBudget} />
        {view.budgets.map((budget) => (
          <BudgetRow
            key={budget.id}
            icon={categoryIconFor(budget.category)}
            color={categoryColorFor(budget.category)}
            name={budget.category}
            spentOfLimitLabel={`${formatInrWhole(budget.spentPaise)} of ${formatInrWhole(budget.limitPaise)}`}
            remainingLabel={remainingLabel(budget.remainingPaise)}
            progress={budget.progress}
            status={budget.status}
            onPress={() => onEditBudget(budget)}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { padding: spacing.lg, gap: spacing.md },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
});

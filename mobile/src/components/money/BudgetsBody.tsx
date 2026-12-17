import { StyleSheet, Text, View } from "react-native";
import { categoryColorFor, categoryIconFor } from "../../constants/categories";
import type { BudgetsView } from "../../services/money";
import { currentMonth, formatInrWhole, formatMonth } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { BudgetRow } from "../BudgetRow";
import { EmptyState } from "../EmptyState";
import { ErrorState } from "../ErrorState";
import { OverlapCard } from "../OverlapCard";
import { ProgressRing } from "../ProgressRing";
import { SectionHeader } from "../SectionHeader";
import { Skeleton } from "../Skeleton";

type BudgetsBodyProps = {
  view: BudgetsView | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
};

/** "₹350 left" or "₹100 over" from a server-computed remainder. */
function remainingLabel(remainingPaise: number): string {
  if (remainingPaise < 0) return `${formatInrWhole(Math.abs(remainingPaise))} over`;
  return `${formatInrWhole(remainingPaise)} left`;
}

/** Summary card plus category rows for the month's budgets. */
export function BudgetsBody({ view, loading, error, onRetry }: BudgetsBodyProps) {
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
        message="Category budgets for this month will appear here."
      />
    );
  }

  const isOver = view.totalRemainingPaise < 0;

  return (
    <>
      <OverlapCard>
        <View style={styles.summaryHeader}>
          <Text style={styles.summaryHeading}>Budgets summary</Text>
          <View style={styles.monthChip}>
            <Text style={styles.monthChipText}>{formatMonth(currentMonth())}</Text>
          </View>
        </View>

        <View style={styles.summaryBody}>
          <ProgressRing progress={view.progress} size={72}>
            <Text style={styles.ringValue}>{Math.round(view.progress * 100)}%</Text>
          </ProgressRing>

          <View style={styles.summaryText}>
            <Text style={styles.summaryTitle}>My budget</Text>
            <Text style={styles.summarySub}>
              {`${formatInrWhole(view.totalSpentPaise)} of ${formatInrWhole(view.totalLimitPaise)}`}
            </Text>
          </View>

          <Text style={[styles.summaryRemaining, isOver ? styles.overBudget : null]}>
            {remainingLabel(view.totalRemainingPaise)}
          </Text>
        </View>
      </OverlapCard>

      <View style={styles.list}>
        <SectionHeader title="Categories" />
        {view.budgets.map((budget) => (
          <BudgetRow
            key={budget.id}
            icon={categoryIconFor(budget.category)}
            color={categoryColorFor(budget.category)}
            name={budget.category}
            spentOfLimitLabel={`${formatInrWhole(budget.spentPaise)} of ${formatInrWhole(budget.limitPaise)}`}
            remainingLabel={remainingLabel(budget.remainingPaise)}
            progress={budget.progress}
          />
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { padding: spacing.lg, gap: spacing.md },
  summaryHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summaryHeading: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  monthChip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  monthChipText: { fontFamily: fontFamilies.medium, fontSize: fontSizes.xs, color: colors.textMuted },
  summaryBody: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  ringValue: { fontFamily: fontFamilies.bold, fontSize: fontSizes.md, color: colors.primary },
  summaryText: { flex: 1, gap: 2 },
  summaryTitle: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  summarySub: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  summaryRemaining: { fontFamily: fontFamilies.bold, fontSize: fontSizes.lg, color: colors.income },
  overBudget: { color: colors.expense },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
});

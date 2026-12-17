import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { BudgetRow } from "../../components/BudgetRow";
import { CategoryIcon } from "../../components/CategoryIcon";
import { GoalCard } from "../../components/GoalCard";
import { ProgressBar } from "../../components/ProgressBar";
import { SectionHeader } from "../../components/SectionHeader";
import { SegmentedTabs } from "../../components/SegmentedTabs";
import { TransactionRow } from "../../components/TransactionRow";
import { EXPENSE_CATEGORIES, EXPENSE_CATEGORY_COLORS, EXPENSE_CATEGORY_ICONS } from "../../constants/categories";
import { sampleBudgets, sampleGoals, sampleTransactions } from "../../data/sample";
import type { BudgetStatus } from "../../services/budgets";
import { formatInrWhole } from "../../theme/format";
import { spacing } from "../../theme/theme";

const TAB_OPTIONS = ["Expenses", "Income"] as const;
type PreviewTab = (typeof TAB_OPTIONS)[number];

/** Preview-only: the real statuses come from the API's budgetHealth. */
function previewStatus(progress: number): BudgetStatus {
  if (progress >= 1) return "OVER";
  if (progress >= 0.8) return "WARNING";
  return "OK";
}

export function PreviewLists() {
  const [tab, setTab] = useState<PreviewTab>("Expenses");

  return (
    <View style={styles.section}>
      <SectionHeader title="SegmentedTabs" />
      <SegmentedTabs options={TAB_OPTIONS} value={tab} onChange={setTab} />

      <SectionHeader title="CategoryIcon" />
      <View style={styles.iconRow}>
        {EXPENSE_CATEGORIES.slice(0, 5).map((category) => (
          <CategoryIcon
            key={category}
            icon={EXPENSE_CATEGORY_ICONS[category]}
            color={EXPENSE_CATEGORY_COLORS[category]}
          />
        ))}
      </View>

      <SectionHeader title="TransactionRow" />
      <View style={styles.stack}>
        {sampleTransactions.slice(0, 3).map((transaction) => (
          <TransactionRow
            key={transaction.id}
            icon={transaction.icon}
            color={transaction.color}
            category={transaction.category}
            description={transaction.description}
            amountLabel={`${transaction.isIncome ? "+" : "-"}${formatInrWhole(transaction.amountPaise)}`}
            isIncome={transaction.isIncome}
          />
        ))}
      </View>

      <SectionHeader title="BudgetRow" />
      <View style={styles.stack}>
        {sampleBudgets.slice(0, 3).map((budget) => (
          <BudgetRow
            key={budget.id}
            icon={budget.icon}
            color={budget.color}
            name={budget.name}
            spentOfLimitLabel={`${formatInrWhole(budget.spentPaise)} of ${formatInrWhole(budget.limitPaise)}`}
            remainingLabel={`${formatInrWhole(budget.remainingPaise)} left`}
            progress={budget.progress}
            status={previewStatus(budget.progress)}
          />
        ))}
      </View>

      <SectionHeader title="GoalCard · horizontal strip" />
      <View style={styles.strip}>
        {sampleGoals.map((goal) => (
          <GoalCard
            key={goal.id}
            icon={goal.icon}
            color={goal.color}
            name={goal.name}
            targetLabel={formatInrWhole(goal.targetPaise)}
            progress={goal.progress}
          />
        ))}
      </View>

      <SectionHeader title="ProgressBar" />
      <ProgressBar progress={0.65} />
      <ProgressBar progress={1} color="#F04438" />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  iconRow: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  stack: { gap: spacing.md },
  strip: { flexDirection: "row", gap: spacing.md },
});

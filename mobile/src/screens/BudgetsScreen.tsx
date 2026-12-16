import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { BudgetRow } from "../components/BudgetRow";
import { BlueHeader } from "../components/BlueHeader";
import { OverlapCard } from "../components/OverlapCard";
import { ProgressRing } from "../components/ProgressRing";
import { Screen } from "../components/Screen";
import { SectionHeader } from "../components/SectionHeader";
import {
  sampleBudgetLimitPaise,
  sampleBudgetProgress,
  sampleBudgetRemainingPaise,
  sampleBudgetSpentPaise,
  sampleBudgets,
} from "../data/sample";
import { TabScreenProps } from "../navigation/types";
import { currentMonth, formatInrWhole, formatMonth } from "../theme/format";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";

type Props = TabScreenProps<"Budgets">;

export function BudgetsScreen(_props: Props) {
  return (
    <Screen scroll padded={false} edges={["top", "left", "right"]}>
      <BlueHeader
        title="Budgets"
        right={
          <Pressable accessibilityLabel="Pick a month" hitSlop={8}>
            <Ionicons name="calendar-outline" size={20} color={colors.textOnPrimary} />
          </Pressable>
        }
      />

      <OverlapCard>
        <View style={styles.summaryHeader}>
          <Text style={styles.summaryHeading}>Budgets summary</Text>
          <View style={styles.monthChip}>
            <Text style={styles.monthChipText}>{formatMonth(currentMonth())}</Text>
            <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
          </View>
        </View>

        <View style={styles.summaryBody}>
          <ProgressRing progress={sampleBudgetProgress} size={72}>
            <Text style={styles.ringValue}>{Math.round(sampleBudgetProgress * 100)}%</Text>
          </ProgressRing>

          <View style={styles.summaryText}>
            <Text style={styles.summaryTitle}>My budget</Text>
            <Text style={styles.summarySub}>
              {formatInrWhole(sampleBudgetSpentPaise)} from {formatInrWhole(sampleBudgetLimitPaise)}
            </Text>
          </View>

          <Text style={styles.summaryRemaining}>{formatInrWhole(sampleBudgetRemainingPaise)}</Text>
        </View>
      </OverlapCard>

      <View style={styles.list}>
        <SectionHeader title="Categories" />
        {sampleBudgets.map((budget) => (
          <BudgetRow
            key={budget.id}
            icon={budget.icon}
            color={budget.color}
            name={budget.name}
            spentOfLimitLabel={`${formatInrWhole(budget.spentPaise)} of ${formatInrWhole(budget.limitPaise)}`}
            remainingLabel={`${formatInrWhole(budget.remainingPaise)} left`}
            progress={budget.progress}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summaryHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summaryHeading: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  monthChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: 999,
    backgroundColor: colors.surfaceAlt,
  },
  monthChipText: { fontFamily: fontFamilies.medium, fontSize: fontSizes.xs, color: colors.textMuted },
  summaryBody: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  ringValue: { fontFamily: fontFamilies.bold, fontSize: fontSizes.md, color: colors.primary },
  summaryText: { flex: 1, gap: 2 },
  summaryTitle: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  summarySub: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  summaryRemaining: { fontFamily: fontFamilies.bold, fontSize: fontSizes.lg, color: colors.income },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxxl },
});

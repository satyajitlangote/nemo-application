import { StyleSheet, Text, View } from "react-native";
import type { BudgetsView, BudgetStatus } from "../../services/budgets";
import { currentMonth, formatInrWhole, formatMonth, remainingLabel } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { OverlapCard } from "../OverlapCard";
import { ProgressRing } from "../ProgressRing";

type BudgetSummaryCardProps = {
  view: BudgetsView;
};

/** The warning the server's status asks the header to show. */
function statusLine(status: BudgetStatus): { text: string; color: string } | null {
  if (status === "WARNING") {
    return { text: "Near your limit - you've used 80% or more.", color: colors.warning };
  }
  if (status === "OVER") return { text: "You're over this month's budget.", color: colors.expense };
  return null;
}

function ringColor(status: BudgetStatus): string {
  if (status === "WARNING") return colors.warning;
  if (status === "OVER") return colors.expense;
  return colors.primary;
}

/** The month's totals, a status-coloured ring and the server's warning. */
export function BudgetSummaryCard({ view }: BudgetSummaryCardProps) {
  const warning = statusLine(view.status);
  const color = ringColor(view.status);
  // No limit set means no ratio to show.
  const percentLabel = view.progress === null ? "—" : `${Math.round(view.progress * 100)}%`;

  return (
    <OverlapCard>
      <View style={styles.summaryHeader}>
        <Text style={styles.summaryHeading}>Budgets summary</Text>
        <View style={styles.monthChip}>
          <Text style={styles.monthChipText}>{formatMonth(currentMonth())}</Text>
        </View>
      </View>

      <View style={styles.summaryBody}>
        <ProgressRing progress={view.progress ?? 0} size={72} color={color}>
          <Text style={[styles.ringValue, { color }]}>{percentLabel}</Text>
        </ProgressRing>

        <View style={styles.summaryText}>
          <Text style={styles.summaryTitle}>My budget</Text>
          <Text style={styles.summarySub}>
            {`${formatInrWhole(view.totalSpentPaise)} of ${formatInrWhole(view.totalLimitPaise)}`}
          </Text>
        </View>

        <Text style={[styles.summaryRemaining, view.totalRemainingPaise < 0 ? styles.overBudget : null]}>
          {remainingLabel(view.totalRemainingPaise)}
        </Text>
      </View>

      {warning ? <Text style={[styles.warning, { color: warning.color }]}>{warning.text}</Text> : null}
    </OverlapCard>
  );
}

const styles = StyleSheet.create({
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
  ringValue: { fontFamily: fontFamilies.bold, fontSize: fontSizes.md },
  summaryText: { flex: 1, gap: 2 },
  summaryTitle: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  summarySub: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  summaryRemaining: { fontFamily: fontFamilies.bold, fontSize: fontSizes.lg, color: colors.income },
  overBudget: { color: colors.expense },
  warning: { marginTop: spacing.sm, fontFamily: fontFamilies.medium, fontSize: fontSizes.xs },
});

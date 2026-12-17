import { StyleSheet, Text, View } from "react-native";
import { Badge } from "../Badge";
import { ProgressRing } from "../ProgressRing";
import type { GoalDto } from "../../services/goals";
import { formatInrWhole, formatMonth } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../../theme/theme";

type GoalSummaryCardProps = {
  goal: GoalDto;
};

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

/** The goal's ring plus every figure the API computed for it. */
export function GoalSummaryCard({ goal }: GoalSummaryCardProps) {
  const percentLabel = `${Math.round(goal.progress * 100)}%`;
  const ringColor = goal.completed ? colors.income : colors.primary;
  const savedLabel = goal.completed
    ? "Fully funded"
    : `${formatInrWhole(goal.remainingPaise)} to go`;

  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <ProgressRing progress={goal.progress} size={84} color={ringColor}>
          <Text style={[styles.percent, { color: ringColor }]}>{percentLabel}</Text>
        </ProgressRing>

        <View style={styles.headline}>
          <View style={styles.badges}>
            {goal.completed ? <Badge label="Completed" tone="income" /> : null}
            {goal.targetMonth && !goal.completed ? (
              <Badge label={`By ${formatMonth(goal.targetMonth)}`} tone="neutral" />
            ) : null}
          </View>
          <Text style={styles.saved}>{savedLabel}</Text>
          <Text style={styles.contributed}>{`${formatInrWhole(goal.contributedPaise)} saved of ${formatInrWhole(goal.targetPaise)}`}</Text>
        </View>
      </View>

      <View style={styles.stats}>
        <StatRow label="Target" value={formatInrWhole(goal.targetPaise)} />
        <StatRow
          label="Monthly plan"
          value={goal.monthlyPaise === null ? "Not set" : formatInrWhole(goal.monthlyPaise)}
        />
        <StatRow label="Deadline" value={goal.targetMonth ? formatMonth(goal.targetMonth) : "None"} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.soft,
  },
  top: { flexDirection: "row", alignItems: "center", gap: spacing.lg },
  percent: { fontFamily: fontFamilies.bold, fontSize: fontSizes.md },
  headline: { flex: 1, gap: spacing.xs },
  badges: { flexDirection: "row", gap: spacing.sm, flexWrap: "wrap" },
  saved: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  contributed: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  stats: { gap: spacing.sm },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  statLabel: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textMuted },
  statValue: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm, color: colors.text },
});

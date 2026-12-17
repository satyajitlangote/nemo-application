import { Pressable, StyleSheet, Text, View } from "react-native";
import { Badge } from "../Badge";
import { CategoryIcon } from "../CategoryIcon";
import { ProgressBar } from "../ProgressBar";
import { goalVisualFor } from "../../data/goalVisuals";
import type { GoalDto } from "../../services/goals";
import { formatInrWhole, formatMonth } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../../theme/theme";

type GoalRowProps = {
  goal: GoalDto;
  onPress: () => void;
};

/** One savings goal in the Goals list: progress, target and deadline. */
export function GoalRow({ goal, onPress }: GoalRowProps) {
  const visual = goalVisualFor(goal.id);
  const remainingLabel = goal.completed
    ? "Completed"
    : `${formatInrWhole(goal.remainingPaise)} to go`;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${goal.name}`}
      onPress={onPress}
    >
      {({ pressed }) => (
        <View style={[styles.card, pressed && styles.pressed]}>
          <View style={styles.heading}>
            <CategoryIcon icon={visual.icon} color={visual.color} />
            <View style={styles.titleBlock}>
              <Text style={styles.name} numberOfLines={1}>
                {goal.name}
              </Text>
              <Text style={styles.target}>{`${formatInrWhole(goal.contributedPaise)} of ${formatInrWhole(goal.targetPaise)}`}</Text>
            </View>
            {goal.completed ? <Badge label="Done" tone="income" /> : null}
            <Text style={[styles.remaining, { color: goal.completed ? colors.income : colors.textMuted }]}>
              {remainingLabel}
            </Text>
          </View>

          <ProgressBar
            progress={goal.progress}
            color={goal.completed ? colors.income : visual.color}
          />

          {goal.targetMonth ? (
            <Text style={styles.deadline}>{`By ${formatMonth(goal.targetMonth)}`}</Text>
          ) : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.soft,
  },
  pressed: { opacity: 0.7 },
  heading: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  titleBlock: { flex: 1, gap: 2 },
  name: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  target: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  remaining: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm },
  deadline: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textMuted },
});

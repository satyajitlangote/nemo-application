import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CategoryIcon } from "./CategoryIcon";
import { ProgressBar } from "./ProgressBar";
import { Badge } from "./Badge";
import type { BudgetStatus } from "../services/budgets";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../theme/theme";

type BudgetRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  name: string;
  /** e.g. "₹650 of ₹1,000". */
  spentOfLimitLabel: string;
  /** e.g. "₹350 left". */
  remainingLabel: string;
  /** spent / limit; null when the limit is zero and there is no ratio. */
  progress: number | null;
  /** OK, WARNING from 80%, OVER from 100% - decided by the server. */
  status: BudgetStatus;
  /** Opens the budget's edit form. */
  onPress?: () => void;
};

/** The pill that explains a status; a zero limit has no percentage to show. */
function statusBadge(status: BudgetStatus): { label: string; tone: "expense" | "estimate" } | null {
  if (status === "OVER") return { label: "Over", tone: "expense" };
  if (status === "WARNING") return { label: "Near limit", tone: "estimate" };
  return null;
}

/** One category's limit with live spending, a status pill and a tap target. */
export function BudgetRow({
  icon,
  color,
  name,
  spentOfLimitLabel,
  remainingLabel,
  progress,
  status,
  onPress,
}: BudgetRowProps) {
  const isOver = status === "OVER";
  const isWarning = status === "WARNING";
  const barColor = isOver ? colors.expense : isWarning ? colors.warning : color;
  // A zero limit has no ratio: show an empty bar, or a full one once spent.
  const barProgress = progress ?? (isOver ? 1 : 0);
  const badge = statusBadge(status);

  const body = (
    <View style={styles.row}>
      <CategoryIcon icon={icon} color={color} />

      <View style={styles.details}>
        <View style={styles.heading}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          {badge ? <Badge label={badge.label} tone={badge.tone} /> : null}
          <Text style={[styles.remaining, { color: barColor }]}>{remainingLabel}</Text>
        </View>
        <Text style={styles.spent}>{spentOfLimitLabel}</Text>
        <ProgressBar progress={barProgress} color={barColor} />
      </View>
    </View>
  );

  if (!onPress) return body;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${name} budget`} onPress={onPress}>
      {({ pressed }) => <View style={pressed && styles.pressed}>{body}</View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.soft,
  },
  pressed: { opacity: 0.7 },
  details: { flex: 1, gap: spacing.xs },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  name: { flex: 1, fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  remaining: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm },
  spent: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});

import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { CategoryIcon } from "./CategoryIcon";
import { ProgressBar } from "./ProgressBar";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../theme/theme";

type BudgetRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  name: string;
  /** e.g. "₹650 of ₹1,000". */
  spentOfLimitLabel: string;
  /** e.g. "₹350 left". */
  remainingLabel: string;
  /** 0 to 1 spent. */
  progress: number;
};

export function BudgetRow({ icon, color, name, spentOfLimitLabel, remainingLabel, progress }: BudgetRowProps) {
  const isOver = progress >= 1;
  const barColor = isOver ? colors.expense : color;

  return (
    <View style={styles.row}>
      <CategoryIcon icon={icon} color={color} />

      <View style={styles.details}>
        <View style={styles.heading}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={[styles.remaining, { color: barColor }]}>{remainingLabel}</Text>
        </View>
        <Text style={styles.spent}>{spentOfLimitLabel}</Text>
        <ProgressBar progress={progress} color={barColor} />
      </View>
    </View>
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
  details: { flex: 1, gap: spacing.xs },
  heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  name: { flex: 1, fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  remaining: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm },
  spent: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});

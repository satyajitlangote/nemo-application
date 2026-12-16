import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fontWeights, radius, spacing } from "../theme/theme";

type BadgeProps = {
  label: string;
  tone?: "estimate" | "income" | "expense" | "neutral";
};

/** Small pill used for statuses such as "Estimate" or "Confirmed". */
export function Badge({ label, tone = "neutral" }: BadgeProps) {
  return (
    <View style={[styles.badge, styles[tone]]}>
      <Text style={[styles.text, styles[`${tone}Text`]]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  text: { fontSize: fontSizes.xs, fontWeight: fontWeights.semibold },
  estimate: { backgroundColor: colors.warningSoft },
  estimateText: { color: colors.warning },
  income: { backgroundColor: colors.incomeSoft },
  incomeText: { color: colors.income },
  expense: { backgroundColor: colors.expenseSoft },
  expenseText: { color: colors.expense },
  neutral: { backgroundColor: colors.surfaceAlt },
  neutralText: { color: colors.textMuted },
});

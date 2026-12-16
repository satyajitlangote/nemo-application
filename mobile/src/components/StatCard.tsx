import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../theme/theme";

type StatCardProps = {
  label: string;
  amount: string;
  detail?: string;
  /** "up" is income (green), "down" is expense (red). */
  direction: "up" | "down";
};

export function StatCard({ label, amount, detail, direction }: StatCardProps) {
  const tone = direction === "up" ? colors.income : colors.expense;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: tone }]}>{label}</Text>
        <View style={[styles.arrow, { backgroundColor: direction === "up" ? colors.incomeSoft : colors.expenseSoft }]}>
          <Ionicons
            name={direction === "up" ? "arrow-up" : "arrow-down"}
            size={16}
            color={tone}
          />
        </View>
      </View>
      <Text style={styles.amount}>{amount}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    gap: spacing.xs,
    ...shadows.soft,
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  label: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm },
  arrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  amount: { fontFamily: fontFamilies.bold, fontSize: fontSizes.xl, color: colors.text },
  detail: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});

import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { frequencyLabel } from "../../data/incomeFrequency";
import type { IncomeSourceDto } from "../../services/incomeSources";
import { formatInrWhole } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../../theme/theme";
import { Badge } from "../Badge";

type IncomeSourceRowProps = {
  source: IncomeSourceDto;
  onPress: () => void;
};

/** One recurring income source: what it is, what it pays and its month value. */
export function IncomeSourceRow({ source, onPress }: IncomeSourceRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Edit ${source.name}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Ionicons name="cash-outline" size={20} color={colors.income} />
      </View>

      <View style={styles.details}>
        <View style={styles.titleRow}>
          <Text style={styles.name} numberOfLines={1}>
            {source.name}
          </Text>
          {source.isPrimary ? <Badge label="Primary" tone="income" /> : null}
        </View>
        <Text style={styles.frequency} numberOfLines={1}>
          {`${formatInrWhole(source.amountPaise)} · ${frequencyLabel(source.frequency)}`}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.monthly}>{formatInrWhole(source.monthlyPaise)}</Text>
        <Text style={styles.perMonth}>per month</Text>
      </View>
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
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.incomeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  details: { flex: 1, gap: 2 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  name: { flexShrink: 1, fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  frequency: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  right: { alignItems: "flex-end", gap: 0 },
  monthly: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.income },
  perMonth: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});

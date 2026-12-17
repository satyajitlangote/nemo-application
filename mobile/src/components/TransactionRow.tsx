import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CategoryIcon } from "./CategoryIcon";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../theme/theme";

type TransactionRowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  category: string;
  description: string;
  /** Already signed and formatted, e.g. "+₹1,200.00". */
  amountLabel: string;
  isIncome: boolean;
  /** Opens the row for editing when given. */
  onPress?: () => void;
};

export function TransactionRow({
  icon,
  color,
  category,
  description,
  amountLabel,
  isIncome,
  onPress,
}: TransactionRowProps) {
  const body = (
    <>
      <CategoryIcon icon={icon} color={color} size={40} />

      <View style={styles.details}>
        <Text style={styles.category} numberOfLines={1}>
          {category}
        </Text>
        <Text style={styles.description} numberOfLines={1}>
          {description}
        </Text>
      </View>

      <Text style={[styles.amount, { color: isIncome ? colors.income : colors.expense }]}>
        {amountLabel}
      </Text>
    </>
  );

  if (!onPress) {
    return <View style={styles.row}>{body}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {body}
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
  details: { flex: 1, gap: 2 },
  category: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  description: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md, color: colors.text },
  amount: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.md },
});

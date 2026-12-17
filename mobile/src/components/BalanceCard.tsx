import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing, touchTarget } from "../theme/theme";

type BalanceCardProps = {
  label: string;
  amount: string;
  /** Small note under the amount, e.g. "Estimate". */
  hint?: string;
  onBellPress?: () => void;
};

/** Dark blue card with the Nemo avatar, the available balance and a bell. */
export function BalanceCard({ label, amount, hint, onBellPress }: BalanceCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.avatar}>
        <Ionicons name="person" size={22} color={colors.textOnPrimary} />
      </View>

      <View style={styles.details}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.amount}>{amount}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Notifications"
        onPress={onBellPress}
        style={({ pressed }) => [styles.bell, pressed && styles.pressed]}
      >
        <Ionicons name="notifications-outline" size={20} color={colors.textOnPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.soft,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  details: { flex: 1, gap: 2 },
  label: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textOnPrimary, opacity: 0.85 },
  amount: { fontFamily: fontFamilies.bold, fontSize: fontSizes.xl, color: colors.textOnPrimary },
  hint: { fontFamily: fontFamilies.medium, fontSize: fontSizes.xs, color: colors.warningSoft },
  bell: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: touchTarget / 2,
    borderWidth: 1,
    borderColor: colors.textOnPrimary,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
});

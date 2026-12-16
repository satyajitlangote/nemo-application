import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, fontWeights, radius, spacing, touchTarget } from "../theme/theme";

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
};

export function Button({ label, onPress, variant = "primary", loading = false, disabled = false }: ButtonProps) {
  const isUnavailable = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isUnavailable, busy: loading }}
      onPress={onPress}
      disabled={isUnavailable}
      style={({ pressed }) => [styles.base, styles[variant], pressed && styles.pressed, isUnavailable && styles.disabled]}
    >
      <View style={styles.content}>
        {loading ? <ActivityIndicator color={variant === "primary" ? colors.textOnPrimary : colors.primary} /> : null}
        <Text style={[styles.label, styles[`${variant}Label`]]}>{label}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget,
    borderRadius: radius.md,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  content: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  label: { fontSize: fontSizes.md, fontWeight: fontWeights.semibold },
  primary: { backgroundColor: colors.primary },
  primaryLabel: { color: colors.textOnPrimary },
  secondary: { backgroundColor: colors.primarySoft },
  secondaryLabel: { color: colors.primaryDark },
  danger: { backgroundColor: colors.expenseSoft },
  dangerLabel: { color: colors.expense },
});

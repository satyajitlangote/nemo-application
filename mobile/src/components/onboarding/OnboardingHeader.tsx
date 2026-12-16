import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../../theme/theme";

type OnboardingHeaderProps = {
  step: number;
  total: number;
  title: string;
  onBack?: () => void;
};

/** Blue step header: back chevron, "Step X of 7", progress bar and title. */
export function OnboardingHeader({ step, total, title, onBack }: OnboardingHeaderProps) {
  const progress = Math.max(0, Math.min(1, step / total));

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={24} color={colors.textOnPrimary} />
          </Pressable>
        ) : (
          <View style={styles.backButton} />
        )}
        <Text style={styles.stepLabel}>
          Step {step} of {total}
        </Text>
        <View style={styles.backButton} />
      </View>

      <View style={styles.track}>
        <View style={[styles.fill, { width: `${progress * 100}%` }]} />
      </View>

      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
    gap: spacing.md,
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  backButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
  stepLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textOnPrimary,
    opacity: 0.9,
  },
  track: {
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.textOnPrimary,
    opacity: 0.3,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill, backgroundColor: colors.textOnPrimary },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xl,
    color: colors.textOnPrimary,
  },
});

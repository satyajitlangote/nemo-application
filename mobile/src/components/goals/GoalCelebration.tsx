import { useEffect } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import Animated, { FadeIn, ZoomIn } from "react-native-reanimated";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

type GoalCelebrationProps = {
  goalName: string;
  onDone: () => void;
};

/** Confetti dots around the card: position plus colour, each staggered. */
const CONFETTI = [
  { style: { top: "10%", left: "14%" }, color: colors.primary },
  { style: { top: "8%", left: "46%" }, color: colors.warning },
  { style: { top: "12%", right: "14%" }, color: colors.income },
  { style: { top: "40%", left: "6%" }, color: colors.expense },
  { style: { top: "42%", right: "6%" }, color: colors.primary },
  { style: { bottom: "18%", left: "16%" }, color: colors.income },
  { style: { bottom: "16%", left: "48%" }, color: "#9B51E0" },
  { style: { bottom: "18%", right: "16%" }, color: colors.warning },
] as const;

/** The full-screen Nemo cheer when a contribution completes a goal. */
export function GoalCelebration({ goalName, onDone }: GoalCelebrationProps) {
  useEffect(() => {
    const timer = setTimeout(onDone, 4000);
    return () => clearTimeout(timer);
  }, [onDone]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Close celebration"
      onPress={onDone}
      style={styles.overlay}
    >
      <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.card}>
        {CONFETTI.map((dot, index) => (
          <Animated.View
            key={index}
            entering={FadeIn.delay(150 + index * 70)}
            style={[styles.dot, dot.style, { backgroundColor: dot.color }]}
          />
        ))}

        <Animated.View entering={ZoomIn.delay(120).springify()} style={styles.iconCircle}>
          <Text style={styles.emoji}>🎉</Text>
        </Animated.View>
        <Animated.Text entering={FadeIn.delay(220)} style={styles.title}>
          Goal complete!
        </Animated.Text>
        <Animated.Text entering={FadeIn.delay(300)} style={styles.message}>
          {`${goalName} is fully funded. Nemo is proud of you!`}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(16, 24, 40, 0.65)",
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    zIndex: 10,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xxl,
  },
  dot: { position: "absolute", width: 10, height: 10, borderRadius: 5 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.incomeSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 36 },
  title: { fontFamily: fontFamilies.bold, fontSize: fontSizes.xl, color: colors.text },
  message: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textAlign: "center",
  },
});

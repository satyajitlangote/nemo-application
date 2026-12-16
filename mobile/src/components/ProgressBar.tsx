import { DimensionValue, StyleSheet, View } from "react-native";
import { colors, radius } from "../theme/theme";

type ProgressBarProps = {
  /** 0 to 1. Values outside that range are clamped. */
  progress: number;
  tone?: "primary" | "income" | "expense";
  /** Overrides the tone when a category needs its own colour. */
  color?: string;
  width?: DimensionValue;
};

export function ProgressBar({
  progress,
  tone = "primary",
  color,
  width = "100%",
}: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, progress));
  const fillColor = color ?? styles[tone].backgroundColor;

  return (
    <View
      style={[styles.track, { width }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    >
      <View style={[styles.fill, { width: `${clamped * 100}%`, backgroundColor: fillColor }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.pill },
  primary: { backgroundColor: colors.primary },
  income: { backgroundColor: colors.income },
  expense: { backgroundColor: colors.expense },
});

import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { CategoryIcon } from "./CategoryIcon";
import { ProgressBar } from "./ProgressBar";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../theme/theme";

type GoalCardProps = {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  name: string;
  /** e.g. "₹3,00,000". */
  targetLabel: string;
  /** 0 to 1 saved so far. */
  progress: number;
  /** Opens the goal; without it the card is just a display. */
  onPress?: () => void;
};

/** Fixed-width card for the horizontal goals strip. */
export function GoalCard({ icon, color, name, targetLabel, progress, onPress }: GoalCardProps) {
  const body = (
    <View style={styles.card}>
      <CategoryIcon icon={icon} color={color} size={40} />
      <Text style={styles.name} numberOfLines={1}>
        {name}
      </Text>
      <Text style={styles.target}>{targetLabel}</Text>
      <ProgressBar progress={progress} color={color} />
    </View>
  );

  if (!onPress) return body;

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Open ${name}`} onPress={onPress}>
      {({ pressed }) => <View style={pressed && styles.pressed}>{body}</View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 148,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    ...shadows.soft,
  },
  pressed: { opacity: 0.7 },
  name: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.sm, color: colors.text },
  target: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});

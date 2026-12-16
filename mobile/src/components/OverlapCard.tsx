import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { colors, radius, shadows, spacing } from "../theme/theme";

type OverlapCardProps = {
  children: ReactNode;
  /** How far the card is pulled up over the blue header. */
  overlap?: number;
  style?: ViewStyle;
};

/** White card that sits on top of the blue header. */
export function OverlapCard({ children, overlap = 32, style }: OverlapCardProps) {
  return <View style={[styles.card, { marginTop: -overlap }, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    gap: spacing.md,
    ...shadows.soft,
  },
});

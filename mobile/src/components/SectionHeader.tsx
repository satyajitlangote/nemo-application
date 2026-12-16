import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../theme/theme";

type SectionHeaderProps = {
  title: string;
  /** Shows the round arrow button on the right. */
  onAction?: () => void;
  actionLabel?: string;
};

export function SectionHeader({ title, onAction, actionLabel = "See all" }: SectionHeaderProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {onAction ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          onPress={onAction}
          style={({ pressed }) => [styles.action, pressed && styles.pressed]}
        >
          <View style={styles.actionCircle}>
            <Ionicons name="arrow-forward" size={16} color={colors.text} />
          </View>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  title: { fontFamily: fontFamilies.semibold, fontSize: fontSizes.lg, color: colors.text },
  // 48dp hit area around a smaller visual circle, so the target stays tappable.
  action: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  actionCircle: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
});

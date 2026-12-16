import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "./Button";
import { colors, fontSizes, fontWeights, spacing } from "../theme/theme";

export type EmptyStateProps = {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  tone?: "neutral" | "error";
  actionLabel?: string;
  onAction?: () => void;
};

/** The shared layout for "nothing here yet" and "that failed" screens. */
export function EmptyState({
  icon,
  title,
  message,
  tone = "neutral",
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const resolvedIcon = icon ?? (tone === "error" ? "alert-circle-outline" : "file-tray-outline");

  return (
    <View style={styles.wrapper}>
      <View style={[styles.iconCircle, tone === "error" ? styles.iconCircleError : null]}>
        <Ionicons
          name={resolvedIcon}
          size={32}
          color={tone === "error" ? colors.expense : colors.primary}
        />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignItems: "center", gap: spacing.md, padding: spacing.xxl },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleError: { backgroundColor: colors.expenseSoft },
  title: { fontSize: fontSizes.lg, fontWeight: fontWeights.semibold, color: colors.text },
  message: { fontSize: fontSizes.sm, color: colors.textMuted, textAlign: "center" },
});

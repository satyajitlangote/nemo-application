import { Ionicons } from "@expo/vector-icons";
import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import LinearGradient from "react-native-linear-gradient";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../theme/theme";

type BlueHeaderProps = {
  title?: string;
  onBack?: () => void;
  /** Trailing action, e.g. a calendar button. */
  right?: ReactNode;
  monthLabel?: string;
  onPreviousMonth?: () => void;
  onNextMonth?: () => void;
  amountLabel?: string;
  amount?: string;
  children?: ReactNode;
};

/** Blue page header with a 24px bottom radius. */
export function BlueHeader({
  title,
  onBack,
  right,
  monthLabel,
  onPreviousMonth,
  onNextMonth,
  amountLabel,
  amount,
  children,
}: BlueHeaderProps) {
  const showTopRow = Boolean(title) || Boolean(onBack) || Boolean(right);

  return (
    <LinearGradient colors={["#3B7BFF", colors.primary]} style={styles.header}>
      {showTopRow ? (
        <View style={styles.topRow}>
          {onBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={onBack}
              style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}
            >
              <Ionicons name="chevron-back" size={24} color={colors.textOnPrimary} />
            </Pressable>
          ) : (
            <View style={styles.iconButton} />
          )}

          <Text style={styles.title} numberOfLines={1}>
            {title ?? ""}
          </Text>

          <View style={styles.iconButton}>{right}</View>
        </View>
      ) : null}

      {monthLabel ? (
        <View style={styles.monthRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textOnPrimary} />
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <View style={styles.monthActions}>
            <Pressable accessibilityLabel="Previous month" onPress={onPreviousMonth} style={styles.monthHit}>
              <Ionicons name="chevron-back" size={18} color={colors.textOnPrimary} />
            </Pressable>
            <Pressable accessibilityLabel="Next month" onPress={onNextMonth} style={styles.monthHit}>
              <Ionicons name="chevron-forward" size={18} color={colors.textOnPrimary} />
            </Pressable>
          </View>
        </View>
      ) : null}

      {amountLabel ? <Text style={styles.amountLabel}>{amountLabel}</Text> : null}
      {amount ? <Text style={styles.amount}>{amount}</Text> : null}

      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
    borderBottomLeftRadius: radius.header,
    borderBottomRightRadius: radius.header,
  },
  topRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  iconButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: { opacity: 0.6 },
  title: {
    flex: 1,
    textAlign: "center",
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    color: colors.textOnPrimary,
  },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  monthLabel: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.textOnPrimary },
  monthActions: { flexDirection: "row", gap: spacing.xs },
  monthHit: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  amountLabel: {
    textAlign: "center",
    marginTop: spacing.lg,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.textOnPrimary,
    opacity: 0.9,
  },
  amount: {
    textAlign: "center",
    marginTop: spacing.xs,
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.display,
    color: colors.textOnPrimary,
  },
});

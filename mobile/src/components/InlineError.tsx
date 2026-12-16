import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontSizes, radius, spacing } from "../theme/theme";

type InlineErrorProps = {
  message: string;
};

/** Red banner for a failure that belongs to the whole form, not one field. */
export function InlineError({ message }: InlineErrorProps) {
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={18} color={colors.expense} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.expenseSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  text: { flex: 1, fontSize: fontSizes.sm, color: colors.expense },
});

import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../../theme/theme";

type StatementPickerProps = {
  disabled?: boolean;
  onPick: () => void;
};

/** The dashed "choose a PDF" target that starts a statement import. */
export function StatementPicker({ disabled = false, onPick }: StatementPickerProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Choose a PDF bank statement"
      onPress={onPick}
      disabled={disabled}
      style={({ pressed }) => [
        styles.upload,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Ionicons name="cloud-upload-outline" size={28} color={colors.primary} />
      <Text style={styles.title}>Choose a PDF statement</Text>
      <Text style={styles.hint}>Up to 10 MB, exported from your bank</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  upload: {
    minHeight: touchTarget * 2,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.primary,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    padding: spacing.lg,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.md,
    color: colors.primaryDark,
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
});

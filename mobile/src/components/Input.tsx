import { ComponentProps } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors, fontSizes, fontWeights, radius, spacing, touchTarget } from "../theme/theme";

// React Native 0.88 gives TextInput its own instance type, so we ask the
// component for the exact ref type instead of guessing.
type TextInputRef = ComponentProps<typeof TextInput>["ref"];

type InputProps = TextInputProps & {
  label: string;
  /** Validation message from the form. Shows red text under the field. */
  error?: string;
  ref?: TextInputRef;
};

export function Input({ label, error, ref, ...inputProps }: InputProps) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={colors.textFaint}
        style={[styles.input, error ? styles.inputError : null]}
        {...inputProps}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontSize: fontSizes.sm, fontWeight: fontWeights.medium, color: colors.textMuted },
  input: {
    minHeight: touchTarget,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  inputError: { borderColor: colors.expense },
  error: { fontSize: fontSizes.xs, color: colors.expense },
});

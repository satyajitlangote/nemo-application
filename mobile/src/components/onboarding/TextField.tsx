import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  /** Shown under the input, e.g. why a field is optional. */
  hint?: string;
};

/** Labelled single-line input used by the onboarding steps. */
export function TextField({ label, error, hint, style, ...inputProps }: TextFieldProps) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textFaint}
        {...inputProps}
        style={[styles.input, error ? styles.inputError : null, style]}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {!error && hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    marginBottom: spacing.xs,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.expense },
  error: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.expense,
    marginTop: spacing.xs,
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textFaint,
    marginTop: spacing.xs,
  },
});

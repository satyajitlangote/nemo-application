import { StyleSheet, Text, TextInput, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

export type MoneyField = { key: string; label: string };

type MoneyFieldListProps = {
  fields: MoneyField[];
  /** Rupee text per key; "" means unknown (never 0). */
  values: Record<string, string>;
  errors?: Record<string, string>;
  onChange: (key: string, text: string) => void;
};

/** One rupee input per category, with the blank-is-unknown rule spelled out. */
export function MoneyFieldList({ fields, values, errors, onChange }: MoneyFieldListProps) {
  return (
    <View style={styles.list}>
      {fields.map((field) => (
        <View key={field.key}>
          <Text style={styles.label}>{field.label}</Text>
          <TextInput
            accessibilityLabel={`${field.label} in rupees`}
            keyboardType="decimal-pad"
            placeholder="e.g. 15000"
            placeholderTextColor={colors.textFaint}
            value={values[field.key]}
            onChangeText={(text) => onChange(field.key, text)}
            style={[styles.input, errors?.[field.key] ? styles.inputError : null]}
          />
          {errors?.[field.key] ? <Text style={styles.error}>{errors[field.key]}</Text> : null}
        </View>
      ))}
      <Text style={styles.footnote}>
        Leave any line blank if you’re not sure — blank means unknown, not zero.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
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
  footnote: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textFaint,
    lineHeight: 18,
  },
});

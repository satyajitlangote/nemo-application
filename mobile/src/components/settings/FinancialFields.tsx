import { Controller, type Control } from "react-hook-form";
import { StyleSheet, Text, View } from "react-native";
import { FREQUENCY_OPTIONS } from "../../data/incomeFrequency";
import { colors, fontFamilies, fontSizes, spacing } from "../../theme/theme";
import type { ProfileFormValues } from "../../validation/profileSchemas";
import { Input } from "../Input";
import { ChoiceList } from "../onboarding/ChoiceList";

type FinancialFieldsProps = {
  control: Control<ProfileFormValues>;
};

/** The monthly money fields: income, expenses and how often you're paid. */
export function FinancialFields({ control }: FinancialFieldsProps) {
  return (
    <View>
      <Text style={styles.section}>Financial information</Text>
      <Controller
        control={control}
        name="income"
        render={({ field, fieldState }) => (
          <Input
            label="Monthly income"
            placeholder="Leave blank if unknown"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            keyboardType="decimal-pad"
          />
        )}
      />
      <Controller
        control={control}
        name="expense"
        render={({ field, fieldState }) => (
          <Input
            label="Monthly expenses"
            placeholder="Leave blank if unknown"
            value={field.value}
            onBlur={field.onBlur}
            onChangeText={field.onChange}
            ref={field.ref}
            error={fieldState.error?.message}
            keyboardType="decimal-pad"
          />
        )}
      />
      <View style={styles.frequencyBlock}>
        <Text style={styles.label}>How often you’re paid</Text>
        <Controller
          control={control}
          name="frequency"
          render={({ field }) => (
            <ChoiceList
              options={FREQUENCY_OPTIONS}
              selected={[field.value]}
              onSelect={(values) => field.onChange(values[0] ?? field.value)}
            />
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    textTransform: "uppercase",
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
  },
  label: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.textMuted },
  frequencyBlock: { gap: spacing.xs, marginTop: spacing.sm },
});

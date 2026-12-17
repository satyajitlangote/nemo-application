import { StyleSheet, Switch, Text, View } from "react-native";
import type { IncomeFrequency } from "../../services/incomeSources";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { ChoiceList } from "../onboarding/ChoiceList";
import { FREQUENCY_OPTIONS } from "../../data/incomeFrequency";

type IncomeSourceOptionsProps = {
  frequency: IncomeFrequency | undefined;
  frequencyError?: string;
  isPrimary: boolean;
  /** Tapping the selected row keeps it: frequency is required by the API. */
  onFrequencyChange: (value: IncomeFrequency) => void;
  onPrimaryChange: (value: boolean) => void;
};

/** The frequency picker and the "main source" switch of the income form. */
export function IncomeSourceOptions({
  frequency,
  frequencyError,
  isPrimary,
  onFrequencyChange,
  onPrimaryChange,
}: IncomeSourceOptionsProps) {
  return (
    <>
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>How often does it arrive?</Text>
        <ChoiceList
          options={FREQUENCY_OPTIONS}
          selected={frequency ? [frequency] : []}
          error={frequencyError}
          onSelect={(values) => {
            const next = values[0];
            if (next) onFrequencyChange(next);
          }}
        />
      </View>

      <View style={styles.switchRow}>
        <View style={styles.switchText}>
          <Text style={styles.fieldLabel}>Main income source</Text>
          <Text style={styles.switchHint}>Listed first and used as your headline income.</Text>
        </View>
        <Switch
          accessibilityLabel="Main income source"
          value={isPrimary}
          onValueChange={onPrimaryChange}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor={colors.surface}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  fieldLabel: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.textMuted },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  switchText: { flex: 1, gap: 2 },
  switchHint: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
});

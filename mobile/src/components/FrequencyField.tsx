import { StyleSheet, Text, View } from "react-native";
import type { IncomeFrequency } from "../services/auth";
import { colors, fontFamilies, fontSizes, spacing } from "../theme/theme";
import { SegmentedTabs } from "./SegmentedTabs";

const FREQUENCIES: { value: IncomeFrequency; label: string }[] = [
  { value: "WEEKLY", label: "Weekly" },
  { value: "FORTNIGHTLY", label: "Fortnightly" },
  { value: "MONTHLY", label: "Monthly" },
  { value: "YEARLY", label: "Yearly" },
];

type FrequencyFieldProps = {
  value: IncomeFrequency;
  onChange: (value: IncomeFrequency) => void;
  label?: string;
};

/** Label + segmented control for choosing a pay frequency. */
export function FrequencyField({
  value,
  onChange,
  label = "How often are you paid?",
}: FrequencyFieldProps) {
  const selectedLabel = FREQUENCIES.find((item) => item.value === value)?.label ?? "";

  const change = (nextLabel: string) => {
    const match = FREQUENCIES.find((item) => item.label === nextLabel);
    if (match) onChange(match.value);
  };

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <SegmentedTabs
        options={FREQUENCIES.map((item) => item.label)}
        value={selectedLabel}
        onChange={change}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.sm },
  label: { fontSize: fontSizes.sm, fontFamily: fontFamilies.medium, color: colors.textMuted },
});

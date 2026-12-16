import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Option } from "../../data/onboardingOptions";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../../theme/theme";

type ChoiceListProps<T extends string> = {
  options: readonly Option<T>[];
  /** Selected values; empty means nothing chosen yet (unknown, not zero). */
  selected: T[];
  multi?: boolean;
  error?: string;
  onSelect: (values: T[]) => void;
};

/** Single- or multi-select rows, each at least 48dp tall. */
export function ChoiceList<T extends string>({
  options,
  selected,
  multi = false,
  error,
  onSelect,
}: ChoiceListProps<T>) {
  const toggle = (value: T) => {
    if (!multi) {
      onSelect(selected[0] === value ? [] : [value]);
      return;
    }
    onSelect(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value]);
  };

  return (
    <View>
      <View style={styles.list}>
        {options.map((option) => {
          const isSelected = selected.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole={multi ? "checkbox" : "radio"}
              accessibilityState={{ checked: isSelected }}
              onPress={() => toggle(option.value)}
              style={({ pressed }) => [styles.row, isSelected && styles.rowSelected, pressed && styles.pressed]}
            >
              <Text style={[styles.label, isSelected && styles.labelSelected]}>{option.label}</Text>
              {isSelected ? <Ionicons name="checkmark-circle" size={22} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  row: {
    minHeight: touchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  rowSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.7 },
  label: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.md,
    color: colors.text,
  },
  labelSelected: { fontFamily: fontFamilies.medium, color: colors.primaryDark },
  error: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.expense,
    marginTop: spacing.xs,
  },
});

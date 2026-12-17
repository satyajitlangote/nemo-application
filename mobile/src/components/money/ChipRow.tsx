import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

type ChipRowProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

/** One labelled line of filter chips, e.g. the category or period filter. */
export function ChipRow<T extends string>({ label, options, value, onChange }: ChipRowProps<T>) {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {options.map((option) => {
          const isActive = option === value;
          return (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: isActive }}
              onPress={() => onChange(option)}
              style={[styles.chip, isActive && styles.chipActive]}
            >
              <Text style={[styles.text, isActive && styles.textActive]} numberOfLines={1}>
                {option}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  label: { fontFamily: fontFamilies.medium, fontSize: fontSizes.xs, color: colors.textMuted },
  row: { gap: spacing.sm, paddingRight: spacing.lg },
  chip: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  text: { fontFamily: fontFamilies.regular, fontSize: fontSizes.sm, color: colors.textMuted },
  textActive: { fontFamily: fontFamilies.semibold, color: colors.primaryDark },
});

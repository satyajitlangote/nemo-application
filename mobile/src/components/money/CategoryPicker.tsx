import { Pressable, StyleSheet, Text, View } from "react-native";
import {
  EXPENSE_CATEGORIES,
  EXPENSE_CATEGORY_COLORS,
  EXPENSE_CATEGORY_ICONS,
  type ExpenseCategory,
} from "../../constants/categories";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { CategoryIcon } from "../CategoryIcon";
import { SectionHeader } from "../SectionHeader";

type CategoryPickerProps = {
  value: ExpenseCategory;
  error?: string;
  onChange: (category: ExpenseCategory) => void;
};

/** The fixed category grid used by the expense form. */
export function CategoryPicker({ value, error, onChange }: CategoryPickerProps) {
  return (
    <View style={styles.stack}>
      <SectionHeader title="Category" />
      <View style={styles.grid}>
        {EXPENSE_CATEGORIES.map((category) => {
          const isSelected = category === value;
          return (
            <Pressable
              key={category}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onChange(category)}
              style={[styles.item, isSelected && styles.itemSelected]}
            >
              <CategoryIcon
                icon={EXPENSE_CATEGORY_ICONS[category]}
                color={EXPENSE_CATEGORY_COLORS[category]}
              />
              <Text style={styles.label} numberOfLines={1}>
                {category}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: spacing.md,
  },
  item: {
    width: "31%",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  itemSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  label: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.text,
    textAlign: "center",
  },
  error: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.expense },
});

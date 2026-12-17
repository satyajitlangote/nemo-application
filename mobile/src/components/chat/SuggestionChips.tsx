import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

type SuggestionChipsProps = {
  suggestions: string[];
  disabled?: boolean;
  onPick: (suggestion: string) => void;
};

/** Tappable follow-up questions the server chose from this month's data. */
export function SuggestionChips({ suggestions, disabled = false, onPick }: SuggestionChipsProps) {
  if (suggestions.length === 0) return null;

  return (
    <View style={styles.wrap}>
      {suggestions.map((suggestion) => (
        <Pressable
          key={suggestion}
          accessibilityRole="button"
          disabled={disabled}
          onPress={() => onPick(suggestion)}
          style={({ pressed }) => [
            styles.chip,
            pressed && styles.pressed,
            disabled && styles.disabled,
          ]}
        >
          <Text style={styles.label}>{suggestion}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  chip: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    color: colors.primaryDark,
  },
});

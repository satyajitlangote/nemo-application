import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing } from "../theme/theme";

type SegmentedTabsProps<T extends string> = {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedTabs<T extends string>({ options, value, onChange }: SegmentedTabsProps<T>) {
  return (
    <View style={styles.track}>
      {options.map((option) => {
        const isActive = option === value;
        return (
          <Pressable
            key={option}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => onChange(option)}
            style={[styles.segment, isActive && styles.segmentActive]}
          >
            <Text
              style={[styles.label, isActive && styles.labelActive]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
            >
              {option}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    padding: spacing.xs,
    ...shadows.soft,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
  },
  segmentActive: { backgroundColor: colors.surface },
  label: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.textFaint },
  labelActive: {
    color: colors.primary,
    fontFamily: fontFamilies.semibold,
    textDecorationLine: "underline",
    textDecorationColor: colors.primary,
  },
});

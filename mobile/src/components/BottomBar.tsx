import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fontFamilies, fontSizes, radius, shadows, spacing, touchTarget } from "../theme/theme";

export type BottomBarItem = {
  name: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconOutline: keyof typeof Ionicons.glyphMap;
};

/** Shown left then right of the raised Nemo button. */
export const BOTTOM_BAR_ITEMS: BottomBarItem[] = [
  { name: "Home", label: "Home", icon: "home", iconOutline: "home-outline" },
  { name: "Money", label: "Money", icon: "wallet", iconOutline: "wallet-outline" },
  { name: "Budgets", label: "Budgets", icon: "pie-chart", iconOutline: "pie-chart-outline" },
  { name: "Settings", label: "Settings", icon: "settings", iconOutline: "settings-outline" },
];

export const NEMO_TAB = "Assistant";

type BottomBarProps = {
  activeName: string;
  onSelect: (name: string) => void;
};

export function BottomBar({ activeName, onSelect }: BottomBarProps) {
  const insets = useSafeAreaInsets();
  const leftItems = BOTTOM_BAR_ITEMS.slice(0, 2);
  const rightItems = BOTTOM_BAR_ITEMS.slice(2);

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      {leftItems.map((item) => (
        <TabButton key={item.name} item={item} isActive={item.name === activeName} onSelect={onSelect} />
      ))}

      <View style={styles.slot} />

      {rightItems.map((item) => (
        <TabButton key={item.name} item={item} isActive={item.name === activeName} onSelect={onSelect} />
      ))}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ask Nemo"
        onPress={() => onSelect(NEMO_TAB)}
        style={({ pressed }) => [styles.fab, pressed && styles.pressed]}
      >
        <Ionicons name="sparkles" size={26} color={colors.textOnPrimary} />
      </Pressable>
    </View>
  );
}

type TabButtonProps = {
  item: BottomBarItem;
  isActive: boolean;
  onSelect: (name: string) => void;
};

function TabButton({ item, isActive, onSelect }: TabButtonProps) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
      accessibilityLabel={item.label}
      onPress={() => onSelect(item.name)}
      style={styles.tab}
    >
      <Ionicons
        name={isActive ? item.icon : item.iconOutline}
        size={22}
        color={isActive ? colors.primary : colors.textFaint}
      />
      <Text style={[styles.label, isActive && styles.labelActive]}>{item.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.header,
    borderTopRightRadius: radius.header,
    paddingTop: spacing.sm,
    ...shadows.soft,
  },
  tab: {
    flex: 1,
    minHeight: touchTarget,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  slot: { flex: 1 },
  label: { fontFamily: fontFamilies.medium, fontSize: fontSizes.xs, color: colors.textFaint },
  labelActive: { color: colors.primary, fontFamily: fontFamilies.semibold },
  fab: {
    position: "absolute",
    top: -24,
    left: "50%",
    marginLeft: -28,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.soft,
  },
  pressed: { opacity: 0.8 },
});

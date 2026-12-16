import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, ViewStyle } from "react-native";
import { colors, shadows, touchTarget } from "../theme/theme";

type AddButtonProps = {
  onPress: () => void;
  /** Positioning styles, since this floats above screen content. */
  style?: ViewStyle;
};

/** Round blue + button used on Home and Money. */
export function AddButton({ onPress, style }: AddButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add transaction"
      onPress={onPress}
      style={({ pressed }) => [styles.button, style, pressed && styles.pressed]}
    >
      <Ionicons name="add" size={28} color={colors.textOnPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: touchTarget + 8,
    height: touchTarget + 8,
    borderRadius: (touchTarget + 8) / 2,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    ...shadows.soft,
  },
  pressed: { opacity: 0.85 },
});

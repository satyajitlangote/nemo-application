import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, View } from "react-native";
import { colors } from "../theme/theme";

type CategoryIconProps = {
  icon: keyof typeof Ionicons.glyphMap;
  /** Solid colour behind the white glyph. */
  color: string;
  size?: number;
};

/** White icon on a coloured rounded square. */
export function CategoryIcon({ icon, color, size = 44 }: CategoryIconProps) {
  return (
    <View
      style={[
        styles.box,
        { width: size, height: size, borderRadius: size * 0.3, backgroundColor: color },
      ]}
    >
      <Ionicons name={icon} size={size * 0.5} color={colors.surface} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: "center", justifyContent: "center" },
});

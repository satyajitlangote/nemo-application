import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

type ReactionBubbleProps = {
  text: string;
};

/** Nemo's live reply to what the user has answered so far. */
export function ReactionBubble({ text }: ReactionBubbleProps) {
  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Ionicons name="sparkles" size={14} color={colors.textOnPrimary} />
      </View>
      <View style={styles.bubble}>
        <Text style={styles.text}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    flex: 1,
    backgroundColor: colors.primarySoft,
    borderRadius: radius.card,
    borderTopLeftRadius: radius.sm,
    padding: spacing.md,
  },
  text: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.primaryDark,
    lineHeight: 20,
  },
});

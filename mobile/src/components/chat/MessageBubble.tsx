import { StyleSheet, Text, View } from "react-native";
import type { ChatMessage } from "../../services/chat";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

/** One line of the conversation: the user's questions on the right, Nemo's answers on the left. */
export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "USER";

  return (
    <View style={[styles.row, isUser ? styles.rowUser : null]}>
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.nemoBubble]}>
        <Text style={[styles.text, isUser ? styles.userText : null]}>{message.content}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginBottom: spacing.sm,
  },
  rowUser: {
    justifyContent: "flex-end",
  },
  bubble: {
    maxWidth: "88%",
    borderRadius: radius.card,
    padding: spacing.md,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: radius.sm,
  },
  nemoBubble: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: radius.sm,
  },
  text: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 20,
    color: colors.text,
  },
  userText: {
    color: colors.textOnPrimary,
  },
});

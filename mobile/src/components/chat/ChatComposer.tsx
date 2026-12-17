import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";

type ChatComposerProps = {
  value: string;
  sending: boolean;
  onChange: (text: string) => void;
  onSend: () => void;
  onAfford: () => void;
};

const MAX_MESSAGE_CHARS = 2000;

/** Pinned to the bottom of the Nemo screen: ask anything, or ask "can I afford this?". */
export function ChatComposer({ value, sending, onChange, onSend, onAfford }: ChatComposerProps) {
  const canSend = value.trim().length > 0 && !sending;

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Can I afford this?"
        onPress={onAfford}
        disabled={sending}
        style={({ pressed }) => [styles.iconButton, styles.affordButton, pressed && styles.pressed]}
      >
        <Ionicons name="calculator-outline" size={22} color={colors.primary} />
      </Pressable>

      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholder="Ask Nemo about your money"
        placeholderTextColor={colors.textFaint}
        maxLength={MAX_MESSAGE_CHARS}
        multiline
        editable={!sending}
      />

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Send message"
        onPress={onSend}
        disabled={!canSend}
        style={({ pressed }) => [
          styles.iconButton,
          styles.sendButton,
          canSend ? styles.sendReady : null,
          pressed && styles.pressed,
        ]}
      >
        <Ionicons
          name="arrow-up"
          size={20}
          color={canSend ? colors.textOnPrimary : colors.textFaint}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.card,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  affordButton: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sendButton: {
    backgroundColor: colors.surfaceAlt,
  },
  sendReady: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.6,
  },
});

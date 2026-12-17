import { Ionicons } from "@expo/vector-icons";
import { useEffect } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { ChatConversation } from "../../services/chat";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { Button } from "../Button";
import { ConversationListBody } from "./ConversationListBody";

type ConversationListSheetProps = {
  visible: boolean;
  loading: boolean;
  error: string | null;
  conversations: ChatConversation[];
  activeId: string | null;
  onClose: () => void;
  onReload: () => void;
  onPick: (conversation: ChatConversation) => void;
  onNewChat: () => void;
  onDelete: (conversation: ChatConversation) => void;
};

/** Past chats: pick one to continue, start a new one, or delete one for good. */
export function ConversationListSheet({
  visible,
  loading,
  error,
  conversations,
  activeId,
  onClose,
  onReload,
  onPick,
  onNewChat,
  onDelete,
}: ConversationListSheetProps) {
  useEffect(() => {
    if (visible) onReload();
  }, [visible, onReload]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Past chats</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              onPress={onClose}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}
            >
              <Ionicons name="close" size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <ScrollView style={styles.scroller} contentContainerStyle={styles.scrollerContent}>
            <ConversationListBody
              loading={loading}
              conversations={conversations}
              activeId={activeId}
              onPick={onPick}
              onDelete={onDelete}
            />
          </ScrollView>

          <Button label="New chat" variant="secondary" onPress={onNewChat} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(16, 24, 40, 0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.header,
    borderTopRightRadius: radius.header,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    color: colors.text,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceAlt,
  },
  error: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.expense,
  },
  // Lets a long list scroll inside the sheet instead of overflowing it.
  scroller: {
    flexGrow: 0,
    flexShrink: 1,
  },
  scrollerContent: {
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.6,
  },
});

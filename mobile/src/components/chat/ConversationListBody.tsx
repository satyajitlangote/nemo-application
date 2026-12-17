import { Ionicons } from "@expo/vector-icons";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import type { ChatConversation } from "../../services/chat";
import { formatShortDate } from "../../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing } from "../../theme/theme";
import { EmptyState } from "../EmptyState";
import { Skeleton } from "../Skeleton";

type ListBodyProps = {
  loading: boolean;
  conversations: ChatConversation[];
  activeId: string | null;
  onPick: (conversation: ChatConversation) => void;
  onDelete: (conversation: ChatConversation) => void;
};

function Row({
  conversation,
  active,
  onPick,
  onDelete,
}: {
  conversation: ChatConversation;
  active: boolean;
  onPick: (conversation: ChatConversation) => void;
  onDelete: (conversation: ChatConversation) => void;
}) {
  const confirmDelete = () => {
    Alert.alert("Delete chat?", "This conversation and its messages are removed for good.", [
      { text: "Keep it", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => onDelete(conversation) },
    ]);
  };

  return (
    <View style={[styles.row, active && styles.rowActive]}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPick(conversation)}
        style={({ pressed }) => [styles.rowMain, pressed && styles.pressed]}
      >
        <Ionicons name="chatbubble-outline" size={18} color={colors.primary} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle} numberOfLines={1}>
            {conversation.title ?? "Untitled chat"}
          </Text>
          <Text style={styles.rowDate}>{formatShortDate(conversation.updatedAt.slice(0, 10))}</Text>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete conversation"
        onPress={confirmDelete}
        style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
      >
        <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
      </Pressable>
    </View>
  );
}

/** Skeletons while loading, an invitation when empty, the rows after. */
export function ConversationListBody({
  loading,
  conversations,
  activeId,
  onPick,
  onDelete,
}: ListBodyProps) {
  if (loading && conversations.length === 0) {
    return (
      <View style={styles.loading}>
        <Skeleton height={52} />
        <Skeleton height={52} />
        <Skeleton height={52} />
      </View>
    );
  }
  if (conversations.length === 0) {
    return (
      <EmptyState
        icon="chatbubbles-outline"
        title="No past chats yet"
        message="Ask Nemo your first question and it will show up here."
      />
    );
  }
  return (
    <View style={styles.list}>
      {conversations.map((conversation) => (
        <Row
          key={conversation.id}
          conversation={conversation}
          active={conversation.id === activeId}
          onPick={onPick}
          onDelete={onDelete}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: {
    gap: spacing.sm,
  },
  list: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
  },
  rowActive: {
    borderColor: colors.primary,
  },
  rowMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    color: colors.text,
  },
  rowDate: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    color: colors.textMuted,
  },
  deleteButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.6,
  },
});

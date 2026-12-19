import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { useAsync } from "../hooks/useAsync";
import { useDeleteWithConfirm } from "../hooks/useDeleteWithConfirm";
import { AppStackScreenProps } from "../navigation/types";
import { readErrorMessage } from "../services/api";
import {
  deleteAllChatConversations,
  deleteChatConversation,
  fetchConversations,
} from "../services/chat";
import { formatShortDate } from "../theme/format";
import { colors, fontFamilies, fontSizes, radius, spacing, touchTarget } from "../theme/theme";

type Props = AppStackScreenProps<"ChatHistory">;

/** Manage the whole chat history: delete one conversation or all of them. */
export function ChatHistoryScreen({ navigation }: Props) {
  const conversationsState = useAsync(() => fetchConversations(), []);
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState<string | null>(null);
  const {
    deleting,
    error: deleteError,
    confirmDelete,
  } = useDeleteWithConfirm(() => conversationsState.reload());

  const conversations = conversationsState.data?.conversations ?? [];
  const errorMessage = deleteError ?? clearError;
  const settled = !conversationsState.loading && !conversationsState.error;

  const runClearAll = async () => {
    setClearing(true);
    setClearError(null);
    try {
      await deleteAllChatConversations();
      conversationsState.reload();
    } catch (cause: unknown) {
      setClearError(readErrorMessage(cause));
    } finally {
      setClearing(false);
    }
  };

  const clearAll = () => {
    Alert.alert("Delete all chats?", "Every conversation with Nemo is removed for good.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete all", style: "destructive", onPress: () => void runClearAll() },
    ]);
  };

  const removeOne = (conversationId: string) => {
    confirmDelete(
      "Delete this chat?",
      "The conversation and its messages are removed for good.",
      async () => {
        await deleteChatConversation(conversationId);
      },
    );
  };

  return (
    <Screen
      scroll
      padded={false}
      edges={["top", "left", "right"]}
      footer={
        conversations.length > 0 ? (
          <Button label="Delete all chats" variant="danger" onPress={clearAll} loading={clearing} />
        ) : undefined
      }
    >
      <BlueHeader title="Chat history" onBack={() => navigation.goBack()} />

      <View style={styles.content}>
        {errorMessage ? <InlineError message={errorMessage} /> : null}

        {conversationsState.error ? (
          <ErrorState
            title="Couldn't load your chats"
            message={conversationsState.error}
            actionLabel="Try again"
            onAction={conversationsState.reload}
          />
        ) : null}

        {settled && conversations.length === 0 ? (
          <EmptyState
            icon="chatbubbles-outline"
            title="No chats yet"
            message="Conversations with Nemo will show up here."
          />
        ) : null}

        {conversations.map((conversation) => (
          <View key={conversation.id} style={styles.row}>
            <View style={styles.rowLabels}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {conversation.title ?? "Untitled chat"}
              </Text>
              <Text style={styles.rowDate}>{formatShortDate(conversation.updatedAt)}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Delete chat"
              onPress={() => removeOne(conversation.id)}
              disabled={deleting}
              style={({ pressed }) => [styles.trash, pressed && styles.trashPressed]}
            >
              <Ionicons name="trash-outline" size={20} color={colors.expense} />
            </Pressable>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: spacing.xxxl },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingLeft: spacing.lg,
    minHeight: touchTarget,
  },
  rowLabels: { flex: 1, paddingVertical: spacing.sm },
  rowTitle: { fontFamily: fontFamilies.medium, fontSize: fontSizes.sm, color: colors.text },
  rowDate: { fontFamily: fontFamilies.regular, fontSize: fontSizes.xs, color: colors.textFaint },
  trash: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  trashPressed: { opacity: 0.6 },
});

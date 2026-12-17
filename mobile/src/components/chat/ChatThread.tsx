import { StyleSheet, View } from "react-native";
import type { AffordResult, ChatMessage } from "../../services/chat";
import { colors, spacing } from "../../theme/theme";
import { EmptyState } from "../EmptyState";
import { Skeleton } from "../Skeleton";
import { AffordCard } from "./AffordCard";
import { MessageBubble } from "./MessageBubble";

type ChatThreadProps = {
  messages: ChatMessage[];
  afford: AffordResult | null;
  loading: boolean;
};

/** The message list: an invitation when empty, bubbles and the maths card after. */
export function ChatThread({ messages, afford, loading }: ChatThreadProps) {
  if (messages.length === 0 && !loading) {
    return (
      <View style={styles.thread}>
        <EmptyState
          icon="sparkles"
          title="Ask Nemo anything"
          message="Answers come only from your own numbers - Nemo never invents amounts. Pick a suggestion below to start."
        />
      </View>
    );
  }

  return (
    <View style={styles.thread}>
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}
      {afford ? <AffordCard afford={afford} /> : null}
      {loading ? (
        <View style={styles.loading}>
          <Skeleton width="70%" height={56} />
          <Skeleton width="85%" height={56} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  thread: {
    padding: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    backgroundColor: colors.background,
  },
  loading: {
    gap: spacing.sm,
    alignItems: "flex-start",
  },
});

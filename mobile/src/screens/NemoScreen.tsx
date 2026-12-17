import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import type { ScrollViewInstance } from "react-native";
import { BlueHeader } from "../components/BlueHeader";
import { InlineError } from "../components/InlineError";
import { Screen } from "../components/Screen";
import { AffordSheet } from "../components/chat/AffordSheet";
import { ChatComposer } from "../components/chat/ChatComposer";
import { ChatThread } from "../components/chat/ChatThread";
import { ConversationListSheet } from "../components/chat/ConversationListSheet";
import { SuggestionChips } from "../components/chat/SuggestionChips";
import { useChat } from "../hooks/useChat";
import { useConversations } from "../hooks/useConversations";
import { usePullToRefresh } from "../hooks/usePullToRefresh";
import type { AffordRequest, ChatConversation } from "../services/chat";
import { colors, touchTarget } from "../theme/theme";
import { chatMessageSchema } from "../validation/chatSchemas";

/** The centre tab: chat with Nemo, backed by the server's own calculations. */
export function NemoScreen() {
  const chat = useChat();
  const conversations = useConversations();
  const pull = usePullToRefresh(chat.refresh, chat.loading || chat.sending);
  const [draft, setDraft] = useState("");
  const [affordOpen, setAffordOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const scrollRef = useRef<ScrollViewInstance>(null);

  // Keep the newest answer in view whenever the thread grows.
  useEffect(() => {
    if (chat.messages.length > 0 || chat.afford) {
      scrollRef.current?.scrollToEnd({ animated: true });
    }
  }, [chat.messages.length, chat.afford]);

  const handleSend = async () => {
    const parsed = chatMessageSchema.safeParse({ content: draft });
    if (!parsed.success) return;
    if (await chat.send(parsed.data.content)) setDraft("");
  };

  const handleAfford = async (request: AffordRequest) => {
    const question = `Can I afford this? ${request.description} at ₹${request.amount}`;
    if (await chat.send(question, request)) setAffordOpen(false);
  };

  const handleSuggestion = async (suggestion: string) => {
    if (await chat.send(suggestion)) setDraft("");
  };

  const openAfford = () => {
    chat.dismissError();
    setAffordOpen(true);
  };

  const openConversation = async (conversation: ChatConversation) => {
    await chat.open(conversation.id);
    setListOpen(false);
  };

  const startNewChat = async () => {
    await chat.open(null);
    setListOpen(false);
  };

  const deleteConversation = async (conversation: ChatConversation) => {
    const removed = await conversations.remove(conversation.id);
    if (removed && conversation.id === chat.conversationId) await chat.open(null);
  };

  const footer = (
    <View style={styles.footer}>
      {chat.error ? <InlineError message={chat.error} /> : null}
      <SuggestionChips
        suggestions={chat.suggestions}
        disabled={chat.sending}
        onPick={handleSuggestion}
      />
      <ChatComposer
        value={draft}
        sending={chat.sending}
        onChange={setDraft}
        onSend={handleSend}
        onAfford={openAfford}
      />
    </View>
  );

  return (
    <>
      <Screen
        scroll
        padded={false}
        edges={["top", "left", "right"]}
        footer={footer}
        refreshing={pull.refreshing}
        onRefresh={pull.onRefresh}
        scrollRef={scrollRef}
      >
        <BlueHeader
          title="Nemo"
          amountLabel="Ask anything about your money"
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Past chats"
              onPress={() => setListOpen(true)}
              style={({ pressed }) => [styles.historyButton, pressed && styles.pressed]}
            >
              <Ionicons name="time-outline" size={22} color={colors.textOnPrimary} />
            </Pressable>
          }
        />
        <ChatThread messages={chat.messages} afford={chat.afford} loading={chat.loading} />
      </Screen>

      <AffordSheet
        visible={affordOpen}
        submitting={chat.sending}
        error={chat.error}
        onClose={() => setAffordOpen(false)}
        onConfirm={handleAfford}
      />
      <ConversationListSheet
        visible={listOpen}
        loading={conversations.loading}
        error={conversations.error}
        conversations={conversations.conversations}
        activeId={chat.conversationId}
        onClose={() => setListOpen(false)}
        onReload={conversations.reload}
        onPick={openConversation}
        onNewChat={startNewChat}
        onDelete={deleteConversation}
      />
    </>
  );
}

const styles = StyleSheet.create({
  historyButton: {
    width: touchTarget,
    height: touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.6,
  },
  footer: {
    gap: 8,
  },
});

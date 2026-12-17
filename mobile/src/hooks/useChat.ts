import { useCallback, useState } from "react";
import { readErrorMessage } from "../services/api";
import {
  fetchChatHistory,
  sendChatMessage,
  type AffordRequest,
  type AffordResult,
  type ChatMessage,
} from "../services/chat";

type UseChat = {
  conversationId: string | null;
  messages: ChatMessage[];
  suggestions: string[];
  afford: AffordResult | null;
  loading: boolean;
  sending: boolean;
  error: string | null;
  send: (content: string, afford?: AffordRequest) => Promise<boolean>;
  open: (conversationId: string | null) => Promise<void>;
  refresh: () => Promise<void>;
  dismissError: () => void;
};

/**
 * The open conversation: its history, its server-chosen suggestions and one
 * send at a time. Nothing is added locally until the server has answered,
 * so a failed reply leaves the thread exactly as it was.
 */
export function useChat(): UseChat {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [afford, setAfford] = useState<AffordResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const history = await fetchChatHistory(id);
      setMessages(history.messages);
      setSuggestions(history.suggestions);
      setAfford(null);
      setError(null);
    } catch (cause: unknown) {
      setError(readErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  const open = useCallback(
    async (id: string | null) => {
      setConversationId(id);
      setMessages([]);
      setSuggestions([]);
      setAfford(null);
      setError(null);
      if (id) await load(id);
    },
    [load],
  );

  const refresh = useCallback(async () => {
    if (conversationId) await load(conversationId);
  }, [conversationId, load]);

  const send = useCallback(
    async (content: string, affordRequest?: AffordRequest): Promise<boolean> => {
      setSending(true);
      setError(null);
      try {
        const result = await sendChatMessage({
          content,
          conversationId: conversationId ?? undefined,
          afford: affordRequest,
        });
        setConversationId(result.conversationId);
        setMessages((current) => [...current, result.userMessage, result.assistantMessage]);
        setSuggestions(result.suggestions);
        setAfford(result.afford);
        return true;
      } catch (cause: unknown) {
        setError(readErrorMessage(cause));
        return false;
      } finally {
        setSending(false);
      }
    },
    [conversationId],
  );

  const dismissError = useCallback(() => setError(null), []);

  return {
    conversationId,
    messages,
    suggestions,
    afford,
    loading,
    sending,
    error,
    send,
    open,
    refresh,
    dismissError,
  };
}

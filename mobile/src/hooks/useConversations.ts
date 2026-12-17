import { useCallback, useState } from "react";
import { readErrorMessage } from "../services/api";
import {
  deleteChatConversation,
  fetchConversations,
  type ChatConversation,
} from "../services/chat";

type UseConversations = {
  conversations: ChatConversation[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  remove: (id: string) => Promise<boolean>;
};

/** The "past chats" list: reloaded when the sheet opens, trimmed on delete. */
export function useConversations(): UseConversations {
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const page = await fetchConversations();
      setConversations(page.conversations);
      setError(null);
    } catch (cause: unknown) {
      setError(readErrorMessage(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      await deleteChatConversation(id);
      setConversations((current) => current.filter((item) => item.id !== id));
      return true;
    } catch (cause: unknown) {
      setError(readErrorMessage(cause));
      return false;
    }
  }, []);

  return { conversations, loading, error, reload, remove };
}

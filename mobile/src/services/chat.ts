import { apiRequest } from "./api";

// Chat with Nemo. The server talks to Gemini and does every calculation;
// this file only moves questions and answers.

export type ChatMessage = {
  id: string;
  role: string;
  content: string;
  createdAt: string;
};

export type ChatConversation = {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
};

/** The server's "can I afford this?" maths, in whole paise. */
export type AffordResult = {
  description: string;
  month: string;
  amountPaise: number;
  availablePaise: number;
  afterPaise: number;
  canAfford: boolean;
  availableIsEstimate: boolean;
};

export type AffordRequest = {
  description: string;
  amount: number;
};

export type SendChatInput = {
  content: string;
  conversationId?: string;
  afford?: AffordRequest;
};

export type SendChatResult = {
  conversationId: string;
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
  suggestions: string[];
  afford: AffordResult | null;
};

export type ChatHistory = {
  conversation: ChatConversation;
  messages: ChatMessage[];
  suggestions: string[];
};

export async function fetchConversations(): Promise<{ conversations: ChatConversation[] }> {
  return apiRequest("/api/chat/conversations");
}

export async function fetchChatHistory(conversationId: string): Promise<ChatHistory> {
  return apiRequest(`/api/chat/conversations/${encodeURIComponent(conversationId)}/messages`);
}

export async function sendChatMessage(input: SendChatInput): Promise<SendChatResult> {
  return apiRequest("/api/chat/messages", { method: "POST", body: input });
}

export async function deleteChatConversation(
  conversationId: string,
): Promise<{ deleted: boolean }> {
  return apiRequest(`/api/chat/conversations/${encodeURIComponent(conversationId)}`, {
    method: "DELETE",
  });
}

/** Clears the whole history at once; the count says how many went. */
export async function deleteAllChatConversations(): Promise<{ deleted: number }> {
  return apiRequest("/api/chat/conversations", { method: "DELETE" });
}

import { ChatError, CHAT_MESSAGES } from "../lib/chat-error.js";
import { rupeesToPaise } from "./money.service.js";
import { askChat } from "./chat-gemini.service.js";
import {
  buildChatContext,
  suggestQuestions,
  type AffordCheck,
  type ChatContext,
} from "./chat-context.service.js";
import {
  appendMessage,
  loadConversation,
  loadMessages,
  startConversation,
  touchConversation,
  type ConversationDto,
  type MessageDto,
} from "./conversation.service.js";
import type { SendMessageInput } from "../validation/chat.schema.js";

export type SendResult = {
  conversationId: string;
  userMessage: MessageDto;
  assistantMessage: MessageDto;
  suggestions: string[];
  afford: AffordCheck | null;
};

export type HistoryResult = {
  conversation: ConversationDto;
  messages: MessageDto[];
  suggestions: string[];
};

/**
 * "Can I afford this?" answered here in whole paise, so the figure the model
 * quotes and the figure the app shows are the same server-computed number.
 */
function checkAfford(
  context: ChatContext,
  request: NonNullable<SendMessageInput["afford"]>,
): AffordCheck {
  const amountPaise = rupeesToPaise(request.amount);
  const availablePaise = context.totals.availableBalancePaise;
  const afterPaise = availablePaise - amountPaise;
  return {
    description: request.description,
    month: context.month,
    amountPaise,
    availablePaise,
    afterPaise,
    canAfford: afterPaise >= 0,
    availableIsEstimate: context.totals.availableBalanceIsEstimate,
  };
}

/** Continues the named conversation, or starts one from the first question. */
async function requireConversation(
  userId: string,
  conversationId: string,
): Promise<ConversationDto> {
  const existing = await loadConversation(userId, conversationId);
  if (!existing) throw new ChatError(CHAT_MESSAGES.conversationNotFound, 404);
  return existing;
}

/**
 * One send: ask the model with fresh context first, and save the exchange
 * only after it answers - a failed reply leaves nothing behind for the user
 * to clean up, and the composer keeps their text.
 */
export async function sendMessage(userId: string, input: SendMessageInput): Promise<SendResult> {
  const existing = input.conversationId
    ? await requireConversation(userId, input.conversationId)
    : null;
  const context = await buildChatContext(userId, input.content);
  const afford = input.afford ? checkAfford(context, input.afford) : null;
  const history = existing ? await loadMessages(existing.id) : [];
  const answer = await askChat(input.content, context, afford, history);
  const conversation = existing ?? (await startConversation(userId, input.content));
  const userMessage = await appendMessage(conversation.id, "USER", input.content);
  const assistantMessage = await appendMessage(conversation.id, "ASSISTANT", answer);
  await touchConversation(userId, conversation.id);
  return {
    conversationId: conversation.id,
    userMessage,
    assistantMessage,
    suggestions: suggestQuestions(context),
    afford,
  };
}

/** A conversation's history with fresh suggestions; null when it is not yours. */
export async function getHistory(
  userId: string,
  conversationId: string,
): Promise<HistoryResult | null> {
  const conversation = await loadConversation(userId, conversationId);
  if (!conversation) return null;
  const [messages, context] = await Promise.all([
    loadMessages(conversation.id),
    buildChatContext(userId, ""),
  ]);
  return { conversation, messages, suggestions: suggestQuestions(context) };
}

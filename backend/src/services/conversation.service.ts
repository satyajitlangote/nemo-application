import { prisma } from "../lib/prisma.js";

export type ConversationDto = {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
};

export type MessageDto = {
  id: string;
  role: string;
  content: string;
  createdAt: string;
};

const TITLE_CHARS = 40;

type ConversationRow = { id: string; title: string | null; createdAt: Date; updatedAt: Date };
type MessageRow = { id: string; role: string; content: string; createdAt: Date };

function toConversationDto(row: ConversationRow): ConversationDto {
  return {
    id: row.id,
    title: row.title,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toMessageDto(row: MessageRow): MessageDto {
  return {
    id: row.id,
    role: row.role,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
  };
}

/** The first message as the title: its own words, whitespace squeezed, capped. */
function titleFrom(question: string): string {
  const clean = question.trim().replace(/\s+/g, " ");
  if (clean.length <= TITLE_CHARS) return clean;
  return `${clean.slice(0, TITLE_CHARS - 1)}…`;
}

export async function listConversations(userId: string): Promise<ConversationDto[]> {
  const rows = await prisma.conversation.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    take: 50,
  });
  return rows.map(toConversationDto);
}

/** Null means "not yours or not there" - the route answers 404 either way. */
export async function loadConversation(
  userId: string,
  id: string,
): Promise<ConversationDto | null> {
  const row = await prisma.conversation.findFirst({ where: { id, userId } });
  return row ? toConversationDto(row) : null;
}

/** Oldest first, so the history reads the way the conversation happened. */
export async function loadMessages(conversationId: string): Promise<MessageDto[]> {
  const rows = await prisma.message.findMany({
    where: { conversationId },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  return rows.map(toMessageDto);
}

/** A new conversation named after the question that started it. */
export async function startConversation(
  userId: string,
  question: string,
): Promise<ConversationDto> {
  const row = await prisma.conversation.create({ data: { userId, title: titleFrom(question) } });
  return toConversationDto(row);
}

export async function appendMessage(
  conversationId: string,
  role: "USER" | "ASSISTANT",
  content: string,
): Promise<MessageDto> {
  const row = await prisma.message.create({ data: { conversationId, role, content } });
  return toMessageDto(row);
}

/** Moves a conversation to the top of the list after a new exchange. */
export async function touchConversation(userId: string, id: string): Promise<void> {
  await prisma.conversation.updateMany({ where: { id, userId }, data: { updatedAt: new Date() } });
}

/** Removes the conversation and its messages together; false when not yours. */
export async function deleteConversation(userId: string, id: string): Promise<boolean> {
  return prisma.$transaction(async (tx) => {
    const found = await tx.conversation.findFirst({ where: { id, userId } });
    if (!found) return false;
    await tx.message.deleteMany({ where: { conversationId: id } });
    await tx.conversation.deleteMany({ where: { id, userId } });
    return true;
  });
}

/** Clears the caller's whole chat history; returns how many conversations went. */
export async function deleteAllConversations(userId: string): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const owned = await tx.conversation.findMany({ where: { userId } });
    for (const conversation of owned) {
      await tx.message.deleteMany({ where: { conversationId: conversation.id } });
    }
    await tx.conversation.deleteMany({ where: { userId } });
    return owned.length;
  });
}

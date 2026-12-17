import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});
vi.mock("../src/services/chat-gemini.service.js", () => ({ askChat: vi.fn() }));

import { CHAT_MESSAGES, ChatError } from "../src/lib/chat-error.js";
import { currentUtcMonth } from "../src/lib/month.js";
import { askChat } from "../src/services/chat-gemini.service.js";
import { getHistory, sendMessage } from "../src/services/chat.service.js";
import { startConversation } from "../src/services/conversation.service.js";
import { db, resetDb } from "./helpers/mock-db.js";

function seedIncomeSource(userId: string, amountPaise: number) {
  db.incomeSource.push({
    id: `i-${db.incomeSource.length + 1}`,
    userId,
    name: "Salary",
    amountPaise,
    frequency: "MONTHLY",
    isPrimary: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

beforeEach(() => {
  resetDb();
  vi.mocked(askChat).mockReset();
  vi.mocked(askChat).mockResolvedValue("Nemo answer.");
});

describe("sendMessage", () => {
  it("starts a conversation from the first question and saves both messages", async () => {
    const result = await sendMessage("user-a", { content: "How much is left?" });

    expect(result.conversationId).toBeTruthy();
    expect(db.conversation).toHaveLength(1);
    expect(db.conversation[0]?.title).toBe("How much is left?");
    expect(result.userMessage).toMatchObject({ role: "USER", content: "How much is left?" });
    expect(result.assistantMessage).toMatchObject({ role: "ASSISTANT", content: "Nemo answer." });
    expect(db.message).toHaveLength(2);
    expect(result.suggestions.length).toBeGreaterThan(0);
    expect(result.afford).toBeNull();
  });

  it("continues the named conversation with the earlier exchange as history", async () => {
    const first = await sendMessage("user-a", { content: "First question" });
    const second = await sendMessage("user-a", {
      content: "And then?",
      conversationId: first.conversationId,
    });

    expect(second.conversationId).toBe(first.conversationId);
    expect(db.conversation).toHaveLength(1);
    expect(db.message).toHaveLength(4);

    const [, , , history] = vi.mocked(askChat).mock.calls[1] ?? [];
    expect(history?.map((row) => row.content)).toEqual(["First question", "Nemo answer."]);
  });

  it("saves nothing at all when the model fails", async () => {
    vi.mocked(askChat).mockRejectedValue(new ChatError(CHAT_MESSAGES.aiUnavailable, 503));

    await expect(sendMessage("user-a", { content: "Hello" })).rejects.toThrow(
      CHAT_MESSAGES.aiUnavailable,
    );
    expect(db.conversation).toHaveLength(0);
    expect(db.message).toHaveLength(0);
  });

  it("refuses a conversation that is not the caller's, before spending the model", async () => {
    const theirs = await startConversation("user-b", "Secret plan");

    await expect(
      sendMessage("user-a", { content: "Hi", conversationId: theirs.id }),
    ).rejects.toThrow(CHAT_MESSAGES.conversationNotFound);
    expect(askChat).not.toHaveBeenCalled();
  });

  it("answers 'can I afford this' with server-side paise maths", async () => {
    seedIncomeSource("user-a", 1_000_000);

    const result = await sendMessage("user-a", {
      content: "Can I afford this?",
      afford: { description: "Headphones", amount: 2500 },
    });

    expect(result.afford).toEqual({
      description: "Headphones",
      month: currentUtcMonth(),
      amountPaise: 250_000,
      availablePaise: 1_000_000,
      afterPaise: 750_000,
      canAfford: true,
      availableIsEstimate: true,
    });
  });

  it("marks a purchase the balance cannot cover as unaffordable", async () => {
    seedIncomeSource("user-a", 100_000);

    const result = await sendMessage("user-a", {
      content: "Can I afford this?",
      afford: { description: "Laptop", amount: 5000 },
    });

    expect(result.afford).toMatchObject({
      amountPaise: 500_000,
      availablePaise: 100_000,
      afterPaise: -400_000,
      canAfford: false,
    });
  });
});

describe("getHistory", () => {
  it("returns the caller's messages with fresh suggestions", async () => {
    const sent = await sendMessage("user-a", { content: "Hello" });

    const history = await getHistory("user-a", sent.conversationId);

    expect(history?.conversation.id).toBe(sent.conversationId);
    expect(history?.messages).toHaveLength(2);
    expect(history?.suggestions.length).toBeGreaterThan(0);
  });

  it("returns null for a conversation that belongs to someone else", async () => {
    const theirs = await startConversation("user-b", "Theirs");

    expect(await getHistory("user-a", theirs.id)).toBeNull();
  });
});

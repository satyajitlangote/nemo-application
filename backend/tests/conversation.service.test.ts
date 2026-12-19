import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import {
  appendMessage,
  deleteAllConversations,
  deleteConversation,
  listConversations,
  loadConversation,
  loadMessages,
  startConversation,
  touchConversation,
} from "../src/services/conversation.service.js";

beforeEach(resetDb);

describe("startConversation", () => {
  it("titles the conversation with the first question as asked", async () => {
    const conversation = await startConversation("user-a", "  How much is left?  ");

    expect(conversation.title).toBe("How much is left?");
    expect(conversation.id).toBeTruthy();
  });

  it("caps a long first question at forty characters", async () => {
    const conversation = await startConversation("user-a", "x".repeat(80));

    expect(conversation.title).toHaveLength(40);
  });
});

describe("listConversations", () => {
  it("lists only the caller's conversations", async () => {
    await startConversation("user-a", "Mine");
    await startConversation("user-b", "Theirs");

    const list = await listConversations("user-a");
    expect(list).toHaveLength(1);
    expect(list[0]?.title).toBe("Mine");
  });

  it("returns the most recently touched conversation first", async () => {
    const first = await startConversation("user-a", "First");
    const second = await startConversation("user-a", "Second");
    const firstRow = db.conversation.find((row) => row.id === first.id);
    if (firstRow) firstRow.updatedAt = new Date(Date.now() + 5_000);

    const list = await listConversations("user-a");
    expect(list.map((row) => row.id)).toEqual([first.id, second.id]);
    expect(await touchConversation("user-a", first.id)).toBeUndefined();
  });
});

describe("loadMessages", () => {
  it("keeps messages in the order they were sent", async () => {
    const conversation = await startConversation("user-a", "Hi");
    await appendMessage(conversation.id, "USER", "Hi");
    await appendMessage(conversation.id, "ASSISTANT", "Hello!");

    const messages = await loadMessages(conversation.id);
    expect(messages.map((row) => row.role)).toEqual(["USER", "ASSISTANT"]);
    expect(messages.map((row) => row.content)).toEqual(["Hi", "Hello!"]);
  });

  it("never returns another conversation's messages", async () => {
    const mine = await startConversation("user-a", "Hi");
    const theirs = await startConversation("user-b", "Hey");
    await appendMessage(theirs.id, "USER", "Secret");

    expect(await loadMessages(mine.id)).toHaveLength(0);
  });
});

describe("loadConversation", () => {
  it("returns null for a conversation that is not the caller's", async () => {
    const theirs = await startConversation("user-b", "Theirs");

    expect(await loadConversation("user-a", theirs.id)).toBeNull();
    expect(await loadConversation("user-a", "missing-id")).toBeNull();
    expect(await loadConversation("user-b", theirs.id)).not.toBeNull();
  });
});

describe("deleteConversation", () => {
  it("removes the conversation together with its messages", async () => {
    const conversation = await startConversation("user-a", "Bye");
    await appendMessage(conversation.id, "USER", "Bye");

    expect(await deleteConversation("user-a", conversation.id)).toBe(true);
    expect(db.conversation).toHaveLength(0);
    expect(db.message).toHaveLength(0);
  });

  it("refuses to delete another user's conversation", async () => {
    const theirs = await startConversation("user-b", "Theirs");

    expect(await deleteConversation("user-a", theirs.id)).toBe(false);
    expect(db.conversation).toHaveLength(1);
  });
});

describe("deleteAllConversations", () => {
  it("clears every conversation and message the caller owns", async () => {
    const first = await startConversation("user-a", "First");
    const second = await startConversation("user-a", "Second");
    await appendMessage(first.id, "USER", "Hi");
    await appendMessage(second.id, "USER", "Hello");

    expect(await deleteAllConversations("user-a")).toBe(2);
    expect(db.conversation).toHaveLength(0);
    expect(db.message).toHaveLength(0);
  });

  it("leaves other users' histories untouched", async () => {
    await startConversation("user-a", "Mine");
    const theirs = await startConversation("user-b", "Theirs");
    await appendMessage(theirs.id, "USER", "Keep this");

    expect(await deleteAllConversations("user-a")).toBe(1);
    expect(db.conversation).toHaveLength(1);
    expect(db.message).toHaveLength(1);
  });

  it("answers zero when there was nothing to delete", async () => {
    expect(await deleteAllConversations("user-a")).toBe(0);
  });
});

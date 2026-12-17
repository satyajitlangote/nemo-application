import { describe, expect, it, vi } from "vitest";
import { STATEMENT_MESSAGES } from "../src/lib/statement-error.js";
import { extractStatementRows, type GeminiFetch } from "../src/services/gemini.service.js";

function geminiAnswer(text: string): string {
  return JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] });
}

type Exchange = { status: number; body: string };

function fakeFetch(handler: (url: string, init?: RequestInit) => Exchange): GeminiFetch {
  return async (url, init) => {
    const exchange = handler(url, init);
    return new Response(exchange.body, {
      status: exchange.status,
      headers: { "Content-Type": "application/json" },
    });
  };
}

const validRow = {
  date: "2026-12-01",
  description: "UPI-RELIANCE FRESH",
  amount: 1250.5,
  type: "DEBIT",
  category: "Groceries",
};

const fencedAnswer = "```json\n" + JSON.stringify({ transactions: [validRow] }) + "\n```";

describe("extractStatementRows", () => {
  it("reads rows out of a fenced JSON answer", async () => {
    const body = geminiAnswer(fencedAnswer);
    const result = await extractStatementRows(
      "01/12/2026 x 1250.50",
      fakeFetch(() => ({ status: 200, body })),
    );

    expect(result.rows).toEqual([validRow]);
    expect(result.droppedCount).toBe(0);
  });

  it("drops rows whose amount is not a number and counts them", async () => {
    const body = geminiAnswer(
      JSON.stringify({
        transactions: [validRow, { ...validRow, amount: "abc" }, { ...validRow, amount: null }],
      }),
    );
    const result = await extractStatementRows(
      "text",
      fakeFetch(() => ({ status: 200, body })),
    );

    expect(result.rows).toHaveLength(1);
    expect(result.droppedCount).toBe(2);
  });

  it("sends the statement text and asks for JSON at temperature zero", async () => {
    let seenBody = "";
    let seenUrl = "";
    const fetchImpl = fakeFetch((url, init) => {
      seenBody = String(init?.body);
      seenUrl = url;
      return { status: 200, body: geminiAnswer('{"transactions":[]}') };
    });

    await extractStatementRows("Hello bank statement", fetchImpl);

    expect(seenUrl).toContain(":generateContent?key=");
    expect(seenBody).toContain("Hello bank statement");
    expect(seenBody).toContain('"responseMimeType":"application/json"');
    expect(seenBody).toContain('"temperature":0');
  });

  it("returns an empty list for an answer with no transactions", async () => {
    const body = geminiAnswer('{"transactions":[]}');
    const result = await extractStatementRows(
      "text",
      fakeFetch(() => ({ status: 200, body })),
    );
    expect(result).toEqual({ rows: [], droppedCount: 0 });
  });

  it("answers with the unavailable message when Gemini errors", async () => {
    const fetchImpl = fakeFetch(() => ({ status: 503, body: "upstream sad" }));
    await expect(extractStatementRows("text", fetchImpl)).rejects.toThrow(
      STATEMENT_MESSAGES.aiUnavailable,
    );
  });

  it("answers with the unavailable message when the network fails", async () => {
    const fetchImpl: GeminiFetch = async () => {
      throw new Error("ECONNREFUSED");
    };
    await expect(extractStatementRows("text", fetchImpl)).rejects.toThrow(
      STATEMENT_MESSAGES.aiUnavailable,
    );
  });

  it("answers with the unavailable message when the answer is not JSON", async () => {
    const fetchImpl = fakeFetch(() => ({ status: 200, body: geminiAnswer("sorry, no") }));
    await expect(extractStatementRows("text", fetchImpl)).rejects.toThrow(
      STATEMENT_MESSAGES.aiUnavailable,
    );
  });

  it("fails clearly when the server has no API key configured", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.resetModules();
    const fresh = await import("../src/services/gemini.service.js");
    await expect(fresh.extractStatementRows("text")).rejects.toThrow(
      STATEMENT_MESSAGES.aiNotConfigured,
    );
    vi.unstubAllEnvs();
  });
});

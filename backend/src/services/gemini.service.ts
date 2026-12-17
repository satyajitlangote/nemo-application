import { env } from "../config.js";
import { StatementError, STATEMENT_MESSAGES } from "../lib/statement-error.js";
import { geminiRowSchema, type GeminiRow } from "../validation/statement.schema.js";

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models";
const MAX_PROMPT_CHARS = 30_000;
const MAX_OUTPUT_TOKENS = 8192;
const REQUEST_TIMEOUT_MS = 45_000;
const MAX_CANDIDATE_ROWS = 500;

const CATEGORY_HINT = [
  "Housing",
  "Groceries",
  "Transportation",
  "Utilities",
  "Shopping",
  "Entertainment",
  "Subscriptions",
  "Healthcare",
  "Debt Repayment",
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Other",
].join(", ");

/** The narrow shape this module needs from fetch, so tests can fake it. */
export type GeminiFetch = (url: string, init?: RequestInit) => Promise<Response>;

export type GeminiExtraction = { rows: GeminiRow[]; droppedCount: number };

function buildPrompt(statementText: string): string {
  return [
    "Extract every transaction from this bank statement.",
    'Reply with JSON only: {"transactions": [{"date": "YYYY-MM-DD",',
    '"description": "...", "amount": 1234.56, "type": "DEBIT" or "CREDIT", "category": "..."}]}',
    "Rules:",
    "- amount is a positive number of rupees taken from the statement; never invent an amount.",
    "- DEBIT means money left the account, CREDIT means money arrived.",
    "- date is YYYY-MM-DD with the day first: 05/01/2026 means 5 January 2026.",
    "- description is at most 120 characters, copied from the statement.",
    `- category is one of: ${CATEGORY_HINT} - use "" when unsure.`,
    "- Only real rows from the statement, nothing else.",
    "",
    "Statement:",
    statementText,
  ].join("\n");
}

async function callGemini(prompt: string, fetchImpl: GeminiFetch): Promise<string> {
  if (!env.GEMINI_API_KEY) throw new StatementError(STATEMENT_MESSAGES.aiNotConfigured);
  const url = `${GEMINI_BASE_URL}/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;
  let response: Response;
  try {
    response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new StatementError(STATEMENT_MESSAGES.aiUnavailable);
  }
  if (!response.ok) throw new StatementError(STATEMENT_MESSAGES.aiUnavailable);
  return response.text();
}

function stripCodeFence(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("```")) return trimmed;
  return trimmed
    .replace(/^```[a-z]*\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
}

/** Unwraps the generateContent envelope down to the model's answer text. */
function readAnswerText(envelope: string): string {
  let parsed: unknown;
  try {
    parsed = JSON.parse(envelope);
  } catch {
    throw new StatementError(STATEMENT_MESSAGES.aiUnavailable);
  }
  const root = parsed as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: unknown }> } }>;
  };
  const text = root?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof text !== "string") throw new StatementError(STATEMENT_MESSAGES.aiUnavailable);
  return text;
}

/** Pulls the row array out of the model's answer, tolerating a fence around it. */
function parseRowCandidates(answerText: string): unknown[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(stripCodeFence(answerText));
  } catch {
    throw new StatementError(STATEMENT_MESSAGES.aiUnavailable);
  }
  if (Array.isArray(parsed)) return parsed;
  const wrapper = parsed as { transactions?: unknown } | null;
  if (wrapper && Array.isArray(wrapper.transactions)) return wrapper.transactions;
  throw new StatementError(STATEMENT_MESSAGES.aiUnavailable);
}

/**
 * One round trip to Gemini: statement text in, Zod-checked rows out.
 * Every row that fails the shape check is dropped and counted, never guessed.
 */
export async function extractStatementRows(
  statementText: string,
  fetchImpl: GeminiFetch = fetch,
): Promise<GeminiExtraction> {
  const prompt = buildPrompt(statementText.slice(0, MAX_PROMPT_CHARS));
  const envelope = await callGemini(prompt, fetchImpl);
  const candidates = parseRowCandidates(readAnswerText(envelope)).slice(0, MAX_CANDIDATE_ROWS);
  const rows: GeminiRow[] = [];
  let droppedCount = 0;
  for (const candidate of candidates) {
    const parsed = geminiRowSchema.safeParse(candidate);
    if (parsed.success) rows.push(parsed.data);
    else droppedCount += 1;
  }
  return { rows, droppedCount };
}

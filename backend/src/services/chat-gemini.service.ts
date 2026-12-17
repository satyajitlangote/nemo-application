import { env } from "../config.js";
import { ChatError, CHAT_MESSAGES } from "../lib/chat-error.js";
import { geminiAnswerText } from "../lib/gemini-envelope.js";
import type { AffordCheck, ChatContext } from "./chat-context.service.js";
import { buildContents, buildSystemPrompt, MAX_ANSWER_TOKENS } from "./chat-prompt.service.js";
import type { MessageDto } from "./conversation.service.js";
import { GEMINI_BASE_URL, type GeminiFetch } from "./gemini.service.js";

const REQUEST_TIMEOUT_MS = 45_000;
const MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 500;

type FetchOutcome = { ok: true; envelope: string } | { ok: false; retryable: boolean };

/** A timeout, a dropped connection or a busy upstream is worth a second try. */
function isTransientStatus(status: number): boolean {
  return status === 429 || status >= 500;
}

async function postOnce(url: string, body: string, fetchImpl: GeminiFetch): Promise<FetchOutcome> {
  try {
    const response = await fetchImpl(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) return { ok: false, retryable: isTransientStatus(response.status) };
    return { ok: true, envelope: await response.text() };
  } catch {
    return { ok: false, retryable: true };
  }
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function requestAnswer(url: string, body: string, fetchImpl: GeminiFetch): Promise<string> {
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const outcome = await postOnce(url, body, fetchImpl);
    if (outcome.ok) {
      const answer = geminiAnswerText(outcome.envelope)?.trim();
      if (answer) return answer;
      throw new ChatError(CHAT_MESSAGES.aiUnavailable, 503);
    }
    if (!outcome.retryable || attempt === MAX_ATTEMPTS) {
      throw new ChatError(CHAT_MESSAGES.aiUnavailable, 503);
    }
    await wait(RETRY_DELAY_MS);
  }
  throw new ChatError(CHAT_MESSAGES.aiUnavailable, 503);
}

/**
 * One conversation turn to Gemini: the system rules with the data block, the
 * recent history and the user's question. A timeout, a dropped connection or
 * a busy upstream is retried once; a rejected answer fails immediately with
 * words the user can act on.
 */
export async function askChat(
  question: string,
  context: ChatContext,
  afford: AffordCheck | null,
  history: MessageDto[],
  fetchImpl: GeminiFetch = fetch,
): Promise<string> {
  if (!env.GEMINI_API_KEY) throw new ChatError(CHAT_MESSAGES.aiNotConfigured, 503);
  const url = `${GEMINI_BASE_URL}/${env.GEMINI_MODEL}:generateContent?key=${env.GEMINI_API_KEY}`;
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: buildSystemPrompt(context, afford) }] },
    contents: buildContents(history, question),
    // Thinking off: brief answers do not need a long internal deliberation,
    // and without it a reply lands in seconds instead of tens of seconds.
    generationConfig: {
      temperature: 0,
      maxOutputTokens: MAX_ANSWER_TOKENS,
      thinkingConfig: { thinkingBudget: 0 },
    },
  });
  return requestAnswer(url, body, fetchImpl);
}

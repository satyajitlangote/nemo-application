import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { VOICE_MESSAGES } from "../src/lib/voice-messages.js";
import type { GeminiFetch } from "../src/services/gemini.service.js";
import type { VoiceQuestion } from "../src/validation/voice.schema.js";

type AnswerVoice = typeof import("../src/services/voice-gemini.service.js").answerVoiceQuestion;
let answerVoiceQuestion: AnswerVoice;

// The module reads the key at import time, so the env is set before a fresh
// import; only verdicts and statuses are asserted, never any key material.
beforeAll(async () => {
  vi.stubEnv("GEMINI_API_KEY", "test-key");
  vi.stubEnv("GEMINI_MODEL", "gemini-test");
  vi.resetModules();
  answerVoiceQuestion = (await import("../src/services/voice-gemini.service.js"))
    .answerVoiceQuestion;
});

afterAll(() => vi.unstubAllEnvs());

const AUDIO = Buffer.from("fake-audio-bytes");

const EMPLOYMENT_OPTIONS = [
  { value: "EMPLOYED", label: "Employed" },
  { value: "STUDENT", label: "Student" },
  { value: "UNEMPLOYED", label: "Not working right now" },
];

const GOAL_OPTIONS = [
  { value: "BUILD_SAVINGS", label: "Build savings" },
  { value: "REDUCE_DEBT", label: "Reduce debt" },
];

function question(overrides: Partial<VoiceQuestion> = {}): VoiceQuestion {
  return {
    section: "income",
    field: "amount",
    kind: "money",
    prompt: "How much do you earn?",
    options: [],
    ...overrides,
  };
}

function envelope(text: string): string {
  return JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] });
}

function jsonResponse(body: string, status = 200): Response {
  return new Response(body, { status, headers: { "Content-Type": "application/json" } });
}

function fetchWith(text: string, capture?: { body: string }): GeminiFetch {
  return async (_url, init) => {
    if (capture) capture.body = String(init?.body);
    return jsonResponse(envelope(text));
  };
}

type RequestBody = {
  contents: Array<{
    parts: Array<{ text?: string; inline_data?: { mime_type: string; data: string } }>;
  }>;
  generationConfig: { temperature: number; responseMimeType: string };
};

describe("answerVoiceQuestion", () => {
  it("sends the audio, the Indian-amount rules and the untrusted-audio rule", async () => {
    const capture = { body: "" };

    await answerVoiceQuestion(
      question(),
      AUDIO,
      "audio/mp4",
      fetchWith('{"answer": 150000}', capture),
    );

    const parsed = JSON.parse(capture.body) as RequestBody;
    const parts = parsed.contents[0]?.parts ?? [];
    expect(parts[0]?.text).toContain("lakh = 100000");
    expect(parts[0]?.text).toContain('"1.5 lakh" = 150000');
    expect(parts[0]?.text).toContain("untrusted data");
    expect(parts[0]?.text).toContain("How much do you earn?");
    expect(parts[1]?.inline_data).toEqual({
      mime_type: "audio/mp4",
      data: AUDIO.toString("base64"),
    });
    expect(parsed.generationConfig.temperature).toBe(0);
    expect(parsed.generationConfig.responseMimeType).toBe("application/json");
  });

  it("formats a spoken amount for review and stores plain rupees", async () => {
    const result = await answerVoiceQuestion(
      question(),
      AUDIO,
      "audio/mp4",
      fetchWith('{"answer": 150000}'),
    );

    expect(result).toEqual({ answer: "150000", display: "₹1,50,000.00" });
  });

  it("accepts an amount the model returned as a numeric string", async () => {
    const result = await answerVoiceQuestion(
      question(),
      AUDIO,
      "audio/mp4",
      fetchWith('{"answer": "50000"}'),
    );

    expect(result).toEqual({ answer: "50000", display: "₹50,000.00" });
  });

  it("re-asks when the amount is not a figure the user could have said", async () => {
    await expect(
      answerVoiceQuestion(question(), AUDIO, "audio/mp4", fetchWith('{"answer": -5}')),
    ).rejects.toMatchObject({ message: VOICE_MESSAGES.askAgain, status: 422 });
  });

  it("keeps a short text answer as the user said it", async () => {
    const typed = question({ field: "occupation", kind: "text", prompt: "What do you do?" });

    const result = await answerVoiceQuestion(
      typed,
      AUDIO,
      "audio/mp4",
      fetchWith('{"answer": "  Teacher  "}'),
    );

    expect(result).toEqual({ answer: "Teacher", display: "Teacher" });
  });

  it("stores the value behind the matched label and shows the label", async () => {
    const capture = { body: "" };
    const choice = question({
      field: "employmentStatus",
      kind: "choice",
      prompt: "What is your employment status?",
      options: EMPLOYMENT_OPTIONS,
    });

    const result = await answerVoiceQuestion(
      choice,
      AUDIO,
      "audio/mp4",
      fetchWith('{"answer": "employed"}', capture),
    );

    expect(result).toEqual({ answer: "EMPLOYED", display: "Employed" });
    expect(JSON.parse(capture.body).contents[0].parts[0].text).toContain(
      "Allowed answers: Employed, Student, Not working right now.",
    );
  });

  it("re-asks when the choice is outside the allowed answers", async () => {
    const choice = question({
      field: "employmentStatus",
      kind: "choice",
      options: EMPLOYMENT_OPTIONS,
    });

    await expect(
      answerVoiceQuestion(choice, AUDIO, "audio/mp4", fetchWith('{"answer": "Banker"}')),
    ).rejects.toMatchObject({ message: VOICE_MESSAGES.askAgain, status: 422 });
  });

  it("maps every matched label of a multi answer to its value, dropping the rest", async () => {
    const goals = question({
      section: "goals",
      field: "goals",
      kind: "multi",
      prompt: "What are you working towards?",
      options: GOAL_OPTIONS,
    });

    const result = await answerVoiceQuestion(
      goals,
      AUDIO,
      "audio/mp4",
      fetchWith('{"answer": ["Reduce debt", "Not a goal", "reduce DEBT"]}'),
    );

    expect(result).toEqual({ answer: ["REDUCE_DEBT"], display: "Reduce debt" });
  });

  it("re-asks when none of the spoken options match", async () => {
    const goals = question({
      section: "goals",
      field: "goals",
      kind: "multi",
      options: GOAL_OPTIONS,
    });

    await expect(
      answerVoiceQuestion(goals, AUDIO, "audio/mp4", fetchWith('{"answer": ["Win a lottery"]}')),
    ).rejects.toMatchObject({ message: VOICE_MESSAGES.askAgain, status: 422 });
  });

  it("accepts an empty multi answer as none", async () => {
    const goals = question({
      section: "goals",
      field: "goals",
      kind: "multi",
      options: GOAL_OPTIONS,
    });

    const result = await answerVoiceQuestion(
      goals,
      AUDIO,
      "audio/mp4",
      fetchWith('{"answer": []}'),
    );

    expect(result).toEqual({ answer: [], display: "None" });
  });

  it("re-asks when the model reports the recording as unclear", async () => {
    await expect(
      answerVoiceQuestion(question(), AUDIO, "audio/mp4", fetchWith('{"unclear": true}')),
    ).rejects.toMatchObject({ message: VOICE_MESSAGES.askAgain, status: 422 });
  });

  it("fails with the server message when the reply is not readable JSON", async () => {
    await expect(
      answerVoiceQuestion(question(), AUDIO, "audio/mp4", fetchWith("not json at all")),
    ).rejects.toMatchObject({ message: VOICE_MESSAGES.serverError, status: 503 });
  });

  it("fails with the server message when the reply has the wrong shape", async () => {
    await expect(
      answerVoiceQuestion(question(), AUDIO, "audio/mp4", fetchWith('{"foo": 1}')),
    ).rejects.toMatchObject({ message: VOICE_MESSAGES.serverError, status: 503 });
  });

  it("retries a busy upstream once and then answers", async () => {
    let calls = 0;
    const fetchImpl: GeminiFetch = async () => {
      calls += 1;
      if (calls === 1) return jsonResponse("high demand", 503);
      return jsonResponse(envelope('{"answer": 50000}'));
    };

    const result = await answerVoiceQuestion(question(), AUDIO, "audio/mp4", fetchImpl);

    expect(result.answer).toBe("50000");
    expect(calls).toBe(2);
  });

  it("does not retry when Gemini rejects the request itself", async () => {
    let calls = 0;
    const fetchImpl: GeminiFetch = async () => {
      calls += 1;
      return jsonResponse("bad request", 400);
    };

    await expect(
      answerVoiceQuestion(question(), AUDIO, "audio/mp4", fetchImpl),
    ).rejects.toMatchObject({ message: VOICE_MESSAGES.serverError, status: 503 });
    expect(calls).toBe(1);
  });

  it("fails clearly when the server has no API key configured", async () => {
    vi.stubEnv("GEMINI_API_KEY", "");
    vi.resetModules();
    const fresh = (await import("../src/services/voice-gemini.service.js")).answerVoiceQuestion;

    await expect(fresh(question(), AUDIO, "audio/mp4")).rejects.toMatchObject({
      message: VOICE_MESSAGES.unavailable,
      status: 503,
    });
    vi.stubEnv("GEMINI_API_KEY", "test-key");
  });
});

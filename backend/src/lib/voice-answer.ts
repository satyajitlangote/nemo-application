import type { VoiceAnswerValue, VoiceOption, VoiceQuestion } from "../validation/voice.schema.js";
import { formatInrPaise } from "./format.js";
import { HttpError } from "./http-error.js";
import { VOICE_MESSAGES } from "./voice-messages.js";

/** What the review card shows, and what confirm writes into the form. */
export type VoiceAnswerOk = { answer: string | string[]; display: string };

type OptionHit = { answer: string | string[]; display: string };

/** The model heard nothing usable: the step re-asks the same question. */
function unclear(): HttpError {
  return new HttpError(VOICE_MESSAGES.askAgain, 422);
}

function asRupees(raw: VoiceAnswerValue): number {
  if (typeof raw === "number" && Number.isFinite(raw) && raw >= 0) return Math.round(raw);
  if (typeof raw === "string" && /^\d{1,15}$/.test(raw.trim())) return Number(raw.trim());
  throw unclear();
}

function asText(raw: VoiceAnswerValue): string {
  if (typeof raw === "string" && raw.trim()) return raw.trim();
  if (typeof raw === "number" && Number.isFinite(raw)) return String(raw);
  throw unclear();
}

/** The spoken words are labels; the form stores the matching option value. */
function findOption(spoken: string, options: VoiceOption[]): VoiceOption | undefined {
  const wanted = spoken.trim().toLowerCase();
  return options.find(
    (option) => option.label.toLowerCase() === wanted || option.value.toLowerCase() === wanted,
  );
}

function asChoice(raw: VoiceAnswerValue, options: VoiceOption[]): OptionHit {
  const match = findOption(asText(raw), options);
  if (!match) throw unclear();
  return { answer: match.value, display: match.label };
}

function asMulti(raw: VoiceAnswerValue, options: VoiceOption[]): OptionHit {
  if (!Array.isArray(raw)) throw unclear();
  // "None" spoken aloud arrives as an empty list, which is a real answer.
  if (raw.length === 0) return { answer: [], display: "None" };
  const hits: VoiceOption[] = [];
  for (const item of raw) {
    const match = findOption(item, options);
    if (match && !hits.some((option) => option.value === match.value)) hits.push(match);
  }
  if (hits.length === 0) throw unclear();
  return {
    answer: hits.map((option) => option.value),
    display: hits.map((option) => option.label).join(", "),
  };
}

/**
 * Turns the model's raw answer into the string the form stores plus the
 * display the review shows. Anything that does not fit the question's kind
 * re-asks instead of saving a guess.
 */
export function normalizeAnswer(question: VoiceQuestion, raw: VoiceAnswerValue): VoiceAnswerOk {
  if (question.kind === "money") {
    const rupees = asRupees(raw);
    return { answer: String(rupees), display: formatInrPaise(rupees * 100) };
  }
  if (question.kind === "choice") return asChoice(raw, question.options);
  if (question.kind === "multi") return asMulti(raw, question.options);
  const answer = asText(raw);
  return { answer, display: answer };
}

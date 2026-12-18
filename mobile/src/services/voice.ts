import { apiRequest } from "./api";
import type { FormSection } from "../validation/onboardingSchemas";

// Voice answers: one recording up, one server-validated answer back. The
// server sends the audio to Gemini and owns every figure this file sees.

export type VoiceOption = { value: string; label: string };

export type VoiceQuestion = {
  section: FormSection;
  field: string;
  kind: "money" | "text" | "choice" | "multi";
  prompt: string;
  options: VoiceOption[];
};

export type VoiceAnswer = { answer: string | string[]; display: string };

/** Shown when the microphone cannot be used; the typed form still works. */
export const MIC_DENIED_NOTE =
  "Microphone access is off. Type your answers instead — the form below works normally.";

export const RECORDING_FAILED_NOTE = "Nemo could not start recording. Type your answer instead.";

/** The recorder writes .m4a on every platform this app runs on. */
function mimeFor(uri: string): string {
  if (uri.endsWith(".wav")) return "audio/wav";
  if (uri.endsWith(".webm")) return "audio/webm";
  return "audio/mp4";
}

function uploadBody(question: VoiceQuestion, uri: string): FormData {
  const form = new FormData();
  const mime = mimeFor(uri);
  // React Native's runtime FormData takes { uri, name, type } for a file part;
  // the DOM typing on the global only knows string | Blob, so it is cast once.
  const file = {
    uri: uri.startsWith("file://") ? uri : `file://${uri}`,
    name: "answer.m4a",
    type: mime,
  };
  form.append("audio", file as unknown as Blob);
  form.append("mime", mime);
  form.append("section", question.section);
  form.append("field", question.field);
  form.append("kind", question.kind);
  form.append("prompt", question.prompt);
  form.append("options", JSON.stringify(question.options));
  return form;
}

/** The recording in; the understood answer, formatted for review, out. */
export function uploadVoiceAnswer(question: VoiceQuestion, uri: string): Promise<VoiceAnswer> {
  return apiRequest("/api/onboarding/voice", {
    method: "POST",
    formData: uploadBody(question, uri),
  });
}

/** The server matched the spoken words against this list, so the cast is safe. */
export function asEnumValue<T extends string>(value: string, allowed: readonly T[]): T | null {
  return allowed.includes(value as T) ? (value as T) : null;
}

/** Keeps only the spoken options that belong to the form's allowed list. */
export function asEnumList<T extends string>(value: string | string[], allowed: readonly T[]): T[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is T => allowed.includes(item as T));
}

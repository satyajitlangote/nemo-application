import { z } from "zod";

// Field + answer contracts for voice mode. The mobile form schemas already
// own the real rules, so these stay lenient and only check what the machine
// needs to trust before writing an answer.

const KIND_VALUES = ["money", "text", "choice", "multi"] as const;

const FIELD_VALUES = [
  "name",
  "ageRange",
  "employmentStatus",
  "occupation",
  "amount",
  "period",
  "primarySource",
  "payFrequency",
  "additionalSources",
  "housing",
  "groceries",
  "transportation",
  "utilities",
  "shopping",
  "entertainment",
  "subscriptions",
  "healthcare",
  "other",
  "currentSavings",
  "existingDebt",
  "monthlyRepayment",
  "otherCommitments",
  "goals",
  "challenges",
] as const;

export type VoiceKind = (typeof KIND_VALUES)[number];
export type VoiceField = (typeof FIELD_VALUES)[number];

/** A choice as the user reads it (label) and as the form stores it (value). */
export const voiceOptionSchema = z.object({
  value: z.string().min(1).max(120),
  label: z.string().min(1).max(120),
});
export type VoiceOption = z.infer<typeof voiceOptionSchema>;

/** What the client knows about the question, sent with the recording. */
export const voiceQuestionSchema = z.object({
  section: z.enum(["personal", "income", "expenses", "financial", "goals", "challenges"]),
  field: z.enum(FIELD_VALUES),
  kind: z.enum(KIND_VALUES),
  prompt: z.string().min(1).max(500),
  /** The spoken words to match for choice/multi, in the labels the user sees. */
  options: z.array(voiceOptionSchema).max(30).default([]),
});

/** Raw answer shapes per kind: money is rupees, multi is option values. */
export type VoiceAnswerValue = string | number | string[];

/** What the model returned, before the service normalizes it per kind. */
export const voiceAnswerSchema = z.union([
  z.object({
    answer: z.union([
      z.string().min(1).max(2000),
      z.number().finite(),
      z.array(z.string().min(1).max(120)).max(30),
    ]),
  }),
  z.object({ unclear: z.literal(true) }),
]);

export type VoiceQuestion = z.infer<typeof voiceQuestionSchema>;
export type VoiceAnswer = z.infer<typeof voiceAnswerSchema>;

import type { VoiceRecorder } from "./voice-recorder";
import type { VoiceAnswer, VoiceQuestion } from "../services/voice";

// Shared shapes for the voice session machine: phases, state, and the
// environment every machine function runs against.

export type VoicePhase =
  "off" | "asking" | "listening" | "thinking" | "review" | "unclear" | "error" | "editing" | "done";

/** Writes one confirmed answer into the focused step's form slice. */
export type ApplyAnswer = (field: string, answer: string | string[]) => void;

/** The questions a step registered, with the writer for its answers. */
export type SessionParts = { questions: VoiceQuestion[]; apply: ApplyAnswer };
export type Session = { section: string } & SessionParts;

export const EMPTY_SESSION: Session = { section: "", questions: [], apply: () => undefined };

export type VoiceState = {
  phase: VoicePhase;
  enabled: boolean;
  micDenied: boolean;
  note: string | null;
  questionCount: number;
  index: number;
  /** The question being asked right now, held in state so render can read it. */
  current: VoiceQuestion | null;
  understood: VoiceAnswer | null;
};

export const IDLE: VoiceState = {
  phase: "off",
  enabled: false,
  micDenied: false,
  note: null,
  questionCount: 0,
  index: 0,
  current: null,
  understood: null,
};

export const RECORD_SECONDS = 60;
export const LANGUAGE = "en-IN";
export const ASK_AGAIN_LINE = "I did not catch that. Please say it again.";

/**
 * What the machine reads and writes. Accessors instead of raw refs: the
 * factories receive this object while the provider renders, and every value
 * is read only later, inside handlers, speech callbacks and timers.
 */
export type MachineEnv = {
  readState: () => VoiceState;
  writeState: (next: VoiceState) => void;
  readSession: () => Session;
  writeSession: (next: Session) => void;
  recorder: () => VoiceRecorder;
  setCapTimer: (timer: ReturnType<typeof setTimeout> | null) => void;
  clearCapTimer: () => void;
};

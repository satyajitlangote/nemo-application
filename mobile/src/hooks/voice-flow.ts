import * as Speech from "expo-speech";
import { ApiError, readErrorMessage } from "../services/api";
import { RECORDING_FAILED_NOTE, uploadVoiceAnswer, type VoiceQuestion } from "../services/voice";
import {
  ASK_AGAIN_LINE,
  LANGUAGE,
  RECORD_SECONDS,
  type MachineEnv,
  type VoicePhase,
  type VoiceState,
} from "./voice-types";

// The ask -> record -> upload -> review loop, plus stepping between
// questions. Functions are created once against the environment, so a
// speech or timer callback that fires later always acts on current state.

export type VoiceFlow = ReturnType<typeof createVoiceFlow>;

export function createHelpers(env: MachineEnv) {
  const apply = (next: VoiceState): void => env.writeState(next);
  const goTo = (phase: VoicePhase, extra: Partial<VoiceState> = {}): void =>
    apply({ ...env.readState(), phase, ...extra });
  const clearCap = (): void => env.clearCapTimer();
  const currentQuestion = (): VoiceQuestion | null => env.readState().current;
  return { apply, goTo, clearCap, currentQuestion };
}

export function createVoiceFlow(env: MachineEnv) {
  const { goTo, clearCap, currentQuestion } = createHelpers(env);

  function speakQuestion(question: VoiceQuestion, index: number): void {
    Speech.stop();
    goTo("asking", { index, current: question, understood: null, note: null });
    Speech.speak(question.prompt, {
      language: LANGUAGE,
      onDone: () => void beginListening(),
      onError: () => void beginListening(),
    });
  }

  async function beginListening(): Promise<void> {
    if (env.readState().phase !== "asking") return;
    goTo("listening", { understood: null, note: null });
    const started = await env.recorder().start(RECORD_SECONDS);
    if (!started) {
      goTo("error", { note: RECORDING_FAILED_NOTE });
      return;
    }
    clearCap();
    env.setCapTimer(setTimeout(() => void stopRecording(), RECORD_SECONDS * 1000));
  }

  /** True when the step moved on or the mode switched off mid-answer. */
  function stale(section: string): boolean {
    return env.readSession().section !== section || env.readState().phase !== "thinking";
  }

  async function stopRecording(): Promise<void> {
    if (env.readState().phase !== "listening") return;
    clearCap();
    goTo("thinking", { understood: null, note: null });
    const section = env.readSession().section;
    const question = currentQuestion();
    const uri = await env.recorder().stop();
    if (!uri || !question) {
      goTo("error", { note: RECORDING_FAILED_NOTE });
      return;
    }
    try {
      const understood = await uploadVoiceAnswer(question, uri);
      if (!stale(section)) goTo("review", { understood });
    } catch (cause) {
      if (stale(section)) return;
      if (cause instanceof ApiError && cause.status === 422) reaskWithApology();
      else goTo("error", { note: readErrorMessage(cause) });
    }
  }

  function reaskWithApology(): void {
    Speech.stop();
    goTo("unclear", { understood: null, note: ASK_AGAIN_LINE });
    Speech.speak(ASK_AGAIN_LINE, {
      language: LANGUAGE,
      onDone: reaskCurrent,
      onError: reaskCurrent,
    });
  }

  function reaskCurrent(): void {
    const question = currentQuestion();
    if (question) speakQuestion(question, env.readState().index);
    else goTo("done", { current: null, understood: null, note: null });
  }

  function advance(): void {
    const next = env.readState().index + 1;
    const question = env.readSession().questions[next];
    if (!question) {
      Speech.stop();
      goTo("done", { index: next, current: null, understood: null, note: null });
      return;
    }
    speakQuestion(question, next);
  }

  /** A new step owns the session: stop the old flow, ask its first question. */
  function startSection(questions: VoiceQuestion[]): void {
    Speech.stop();
    clearCap();
    env.recorder().abort();
    if (!env.readState().enabled) {
      goTo("off", { index: 0, current: null, understood: null, note: null });
      return;
    }
    if (questions.length === 0) {
      goTo("done", { index: 0, current: null, understood: null, note: null });
      return;
    }
    speakQuestion(questions[0], 0);
  }

  return { speakQuestion, stopRecording, reaskCurrent, advance, startSection };
}

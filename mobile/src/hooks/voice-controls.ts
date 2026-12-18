import * as Speech from "expo-speech";
import { MIC_DENIED_NOTE } from "../services/voice";
import { createHelpers, type VoiceFlow } from "./voice-flow";
import { EMPTY_SESSION, IDLE, type MachineEnv, type SessionParts } from "./voice-types";

// The user-facing controls and step registration: the toggle, confirming an
// understood answer, and the session that follows the focused step.

export type VoiceControls = ReturnType<typeof createVoiceControls>;

export function createVoiceControls(env: MachineEnv, flow: VoiceFlow) {
  const { apply, goTo, clearCap, currentQuestion } = createHelpers(env);

  function turnOff(): void {
    Speech.stop();
    clearCap();
    env.recorder().abort();
    apply({
      ...env.readState(),
      phase: "off",
      enabled: false,
      micDenied: false,
      note: null,
      index: 0,
      current: null,
      understood: null,
    });
  }

  async function toggle(): Promise<void> {
    if (env.readState().enabled) {
      turnOff();
      return;
    }
    const granted = await env.recorder().requestPermission();
    const questionCount = env.readState().questionCount;
    if (!granted) {
      apply({ ...IDLE, questionCount, micDenied: true, note: MIC_DENIED_NOTE });
      return;
    }
    apply({ ...IDLE, questionCount, enabled: true });
    const question = env.readSession().questions[0];
    if (question) flow.speakQuestion(question, 0);
    else apply({ ...env.readState(), phase: "done", current: null });
  }

  function confirm(): void {
    const question = currentQuestion();
    const { understood } = env.readState();
    if (question && understood) env.readSession().apply(question.field, understood.answer);
    flow.advance();
  }

  function edit(): void {
    goTo("editing", { understood: null, note: null });
  }

  /** Focus entered this step: take the session over and start its questions. */
  function setSession(section: string, latest: SessionParts): void {
    const changed = env.readSession().section !== section;
    env.writeSession({ section, ...latest });
    const questionCount = latest.questions.length;
    if (changed) {
      apply({
        ...env.readState(),
        questionCount,
        index: 0,
        current: null,
        understood: null,
        note: null,
      });
      flow.startSection(latest.questions);
      return;
    }
    if (env.readState().questionCount !== questionCount) {
      apply({ ...env.readState(), questionCount });
    }
  }

  /** A rerender of the owning step: refresh the questions, never restart. */
  function syncQuestions(section: string, latest: SessionParts): void {
    if (env.readSession().section !== section) return;
    env.writeSession({ section, ...latest });
    const questionCount = latest.questions.length;
    if (env.readState().questionCount !== questionCount) {
      apply({ ...env.readState(), questionCount });
    }
  }

  /** Focus left this step; a newer step that already took over is untouched. */
  function clearSession(section: string): void {
    if (env.readSession().section !== section) return;
    Speech.stop();
    clearCap();
    env.recorder().abort();
    env.writeSession(EMPTY_SESSION);
    apply({
      ...env.readState(),
      phase: "off",
      questionCount: 0,
      index: 0,
      current: null,
      understood: null,
      note: null,
    });
  }

  /** The whole flow is going away: stop everything, leave no session behind. */
  function shutdown(): void {
    Speech.stop();
    clearCap();
    env.recorder().abort();
    env.writeSession(EMPTY_SESSION);
  }

  return {
    toggle,
    confirm,
    edit,
    askAgain: flow.reaskCurrent,
    resume: flow.advance,
    setSession,
    syncQuestions,
    clearSession,
    shutdown,
  };
}

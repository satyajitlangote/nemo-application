import { useFocusEffect } from "@react-navigation/native";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { VoiceQuestion } from "../services/voice";
import { createVoiceControls, type VoiceControls } from "./voice-controls";
import { createVoiceFlow } from "./voice-flow";
import { useVoiceRecorder } from "./voice-recorder";
import {
  EMPTY_SESSION,
  IDLE,
  type ApplyAnswer,
  type MachineEnv,
  type Session,
  type VoiceState,
} from "./voice-types";

// One voice machine for the whole onboarding stack: a step only registers
// its questions, and the session follows focus from there.

export type { ApplyAnswer };

export type VoiceValue = VoiceState & {
  toggle: () => Promise<void>;
  stopRecording: () => Promise<void>;
  confirm: () => void;
  edit: () => void;
  askAgain: () => void;
  resume: () => void;
};

type VoiceApi = VoiceValue & {
  setSession: VoiceControls["setSession"];
  syncQuestions: VoiceControls["syncQuestions"];
  clearSession: VoiceControls["clearSession"];
};

const VoiceContext = createContext<VoiceApi | null>(null);

export function VoiceProvider({ children }: { children: ReactNode }) {
  const recorder = useVoiceRecorder();
  const [state, setState] = useState<VoiceState>(IDLE);
  const stateRef = useRef<VoiceState>(state);
  const session = useRef<Session>(EMPTY_SESSION);
  const recorderRef = useRef(recorder);
  const capTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Created once: the machine reaches the refs only through these
  // accessors, so callbacks captured by speech or timers always read the
  // current values, and render itself never touches a ref. The factories
  // only capture the accessors — every read happens later, in event
  // handlers, speech callbacks and timers.
  /* eslint-disable react-hooks/refs */
  const { flow, controls } = useMemo(() => {
    const env: MachineEnv = {
      readState: () => stateRef.current,
      writeState: (next) => {
        stateRef.current = next;
        setState(next);
      },
      readSession: () => session.current,
      writeSession: (next) => {
        session.current = next;
      },
      recorder: () => recorderRef.current,
      setCapTimer: (timer) => {
        capTimer.current = timer;
      },
      clearCapTimer: () => {
        if (capTimer.current) clearTimeout(capTimer.current);
        capTimer.current = null;
      },
    };
    const createdFlow = createVoiceFlow(env);
    return { flow: createdFlow, controls: createVoiceControls(env, createdFlow) };
  }, []);
  /* eslint-enable react-hooks/refs */

  // The recorder object is replaced on rerenders; the machine keeps its ref.
  useEffect(() => {
    recorderRef.current = recorder;
  });

  useEffect(() => {
    return () => controls.shutdown();
  }, [controls]);

  const value: VoiceApi = {
    ...state,
    toggle: controls.toggle,
    stopRecording: flow.stopRecording,
    confirm: controls.confirm,
    edit: controls.edit,
    askAgain: controls.askAgain,
    resume: controls.resume,
    setSession: controls.setSession,
    syncQuestions: controls.syncQuestions,
    clearSession: controls.clearSession,
  };

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
}

export function useVoice(): VoiceApi {
  const value = useContext(VoiceContext);
  if (!value) throw new Error("useVoice must be used inside a VoiceProvider.");
  return value;
}

/** Registers this step's questions; focus changes restart the session. */
export function useVoiceQuestions(
  section: string,
  questions: VoiceQuestion[],
  apply: ApplyAnswer,
): void {
  const { setSession, syncQuestions, clearSession } = useVoice();
  const latest = useRef({ questions, apply });
  useEffect(() => {
    latest.current = { questions, apply };
    syncQuestions(section, latest.current);
  });
  useFocusEffect(
    useCallback(() => {
      setSession(section, latest.current);
      return () => clearSession(section);
    }, [section, setSession, clearSession]),
  );
}

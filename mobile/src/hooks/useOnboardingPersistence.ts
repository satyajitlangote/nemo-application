import { useCallback, useEffect, useRef } from "react";
import { SessionExpiredError, readErrorMessage } from "../services/api";
import { saveOnboardingSection, type SectionAnswers, type SectionKey } from "../services/onboarding";
import {
  EMPTY_FORM,
  FORM_SCHEMAS,
  fieldErrors,
  type FormSection,
  type OnboardingForm,
} from "../validation/onboardingSchemas";
import { sectionAnswers, syncLocalName, type DataState } from "./onboardingState";

const AUTOSAVE_DELAY_MS = 1000;

type PersistenceArgs = {
  setData: (update: (current: DataState) => DataState) => void;
  setErrors: (next: Record<string, string>) => void;
  setSaveError: (message: string | null) => void;
  signOut: () => Promise<void>;
  updateUserName: (name: string) => void;
};

/**
 * Everything that writes answers: the freshest-form ref, debounced autosave,
 * one-shot saves and step validation. The provider owns the state itself.
 */
export function useOnboardingPersistence(args: PersistenceArgs) {
  const { setData, setErrors, setSaveError, signOut, updateUserName } = args;

  // The form lives in a ref too, so a save always reads the freshest answers.
  const formRef = useRef<OnboardingForm>(EMPTY_FORM);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<FormSection | null>(null);

  const handleSaveError = useCallback(
    async (cause: unknown): Promise<boolean> => {
      if (cause instanceof SessionExpiredError) {
        await signOut();
        return false;
      }
      setSaveError(readErrorMessage(cause));
      return false;
    },
    [signOut, setSaveError],
  );

  const persist = useCallback(
    async (section: SectionKey, completed?: boolean): Promise<boolean> => {
      if (timerRef.current) clearTimeout(timerRef.current);
      pendingRef.current = null;
      try {
        const answers: SectionAnswers = sectionAnswers(formRef.current, section);
        const state = await saveOnboardingSection(section, answers, completed);
        // Keep the answers the user is typing; only adopt the server's status.
        setData((current) => ({
          ...current,
          completedSections: state.completedSections,
          completedAt: state.completedAt,
        }));
        if (section === "personal") syncLocalName(answers, updateUserName);
        setSaveError(null);
        return true;
      } catch (cause) {
        return handleSaveError(cause);
      }
    },
    [handleSaveError, setData, setSaveError, updateUserName],
  );

  const scheduleAutosave = useCallback(
    (section: FormSection) => {
      pendingRef.current = section;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        const target = pendingRef.current;
        pendingRef.current = null;
        if (target) void persist(target);
      }, AUTOSAVE_DELAY_MS);
    },
    [persist],
  );

  const updateSection = useCallback(
    <K extends FormSection>(section: K, update: (current: OnboardingForm[K]) => OnboardingForm[K]) => {
      const next: OnboardingForm = { ...formRef.current, [section]: update(formRef.current[section]) };
      formRef.current = next;
      setData((current) => ({ ...current, form: next }));
      setErrors({});
      scheduleAutosave(section);
    },
    [scheduleAutosave, setData, setErrors],
  );

  const validateSection = useCallback(
    (section: SectionKey): boolean => {
      if (section === "statement") return true;
      const result = FORM_SCHEMAS[section].safeParse(formRef.current[section]);
      if (result.success) {
        setErrors({});
        return true;
      }
      setErrors(fieldErrors(result.error));
      return false;
    },
    [setErrors],
  );

  const cancelPending = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    pendingRef.current = null;
  }, []);

  useEffect(() => cancelPending, [cancelPending]);

  return { formRef, persist, updateSection, validateSection, cancelPending, handleSaveError };
}

import { ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SessionExpiredError } from "../services/api";
import { completeOnboarding, fetchOnboarding } from "../services/onboarding";
import { useAuth } from "./useAuth";
import { applyState, EMPTY_DATA, type DataState } from "./onboardingState";
import { OnboardingContext, type OnboardingStatus, type OnboardingValue } from "./onboarding-context";
import { useOnboardingPersistence } from "./useOnboardingPersistence";

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user, status: authStatus, signOut, updateUserName } = useAuth();
  const [status, setStatus] = useState<OnboardingStatus>("loading");
  const [data, setData] = useState<DataState>(EMPTY_DATA);
  const [reviewing, setReviewing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  const { formRef, persist, updateSection, validateSection, cancelPending, handleSaveError } =
    useOnboardingPersistence({ setData, setErrors, setSaveError, signOut, updateUserName });

  const accountNameRef = useRef("");

  // Adjusting state during render (React's documented pattern): a session
  // change must show the splash, never the previous session's answers.
  const [prevAuthStatus, setPrevAuthStatus] = useState(authStatus);
  if (prevAuthStatus !== authStatus) {
    setPrevAuthStatus(authStatus);
    setStatus("loading");
  }

  // No setState before the first await: the boot effect calls this, and the
  // session transition already put status into "loading" during render.
  const load = useCallback(async (): Promise<void> => {
    try {
      const state = await fetchOnboarding();
      const applied = applyState(state, accountNameRef.current);
      formRef.current = applied.form;
      setData(applied);
      setReviewing(false);
      setErrors({});
      setSaveError(null);
      setStatus("ready");
    } catch (cause) {
      if (cause instanceof SessionExpiredError) {
        await signOut();
        return;
      }
      setStatus("error");
    }
  }, [formRef, setErrors, setSaveError, signOut]);

  const finish = useCallback(async (): Promise<boolean> => {
    cancelPending();
    try {
      const state = await completeOnboarding();
      setData((current) => ({ ...current, completedAt: state.completedAt }));
      setReviewing(false);
      setSaveError(null);
      return true;
    } catch (cause) {
      return handleSaveError(cause);
    }
  }, [cancelPending, handleSaveError, setSaveError]);

  // The account name seeds the name field when the server has none yet.
  useEffect(() => {
    accountNameRef.current = user?.name ?? "";
  }, [user?.name]);

  // A fresh session (or a retry) loads the saved answers from scratch.
  useEffect(() => {
    if (authStatus === "signedIn") void load();
  }, [authStatus, load]);

  const reopen = useCallback(() => setReviewing(true), []);
  const exitReview = useCallback(() => setReviewing(false), []);
  const retry = useCallback(() => {
    setStatus("loading");
    void load();
  }, [load]);

  const value = useMemo<OnboardingValue>(
    () => ({
      status,
      form: data.form,
      completedSections: data.completedSections,
      completedAt: data.completedAt,
      reviewing,
      errors,
      saveError,
      updateSection,
      validateSection,
      persist,
      finish,
      reopen,
      exitReview,
      retry,
    }),
    [
      status,
      data,
      reviewing,
      errors,
      saveError,
      updateSection,
      validateSection,
      persist,
      finish,
      reopen,
      exitReview,
      retry,
    ],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

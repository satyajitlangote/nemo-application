import { createContext, useContext } from "react";
import type { SectionKey } from "../services/onboarding";
import type { FormSection, OnboardingForm } from "../validation/onboardingSchemas";

export type OnboardingStatus = "loading" | "ready" | "error";

export type OnboardingValue = {
  /** "loading" until the saved answers arrive, "error" if that fetch failed. */
  status: OnboardingStatus;
  form: OnboardingForm;
  completedSections: SectionKey[];
  completedAt: string | null;
  /** True while the user is revisiting sections from the review screen. */
  reviewing: boolean;
  /** First message per field for the step being edited. */
  errors: Record<string, string>;
  /** Set when a save failed, so a step can warn instead of losing data. */
  saveError: string | null;
  /** Replaces one section's answers; schedules an autosave. */
  updateSection: <K extends FormSection>(
    section: K,
    update: (current: OnboardingForm[K]) => OnboardingForm[K],
  ) => void;
  /** Validates the section against its schema and stores any field errors. */
  validateSection: (section: SectionKey) => boolean;
  /** Saves one section now; `completed` marks it done (true) or skipped (false). */
  persist: (section: SectionKey, completed?: boolean) => Promise<boolean>;
  /** Marks the whole flow finished; resolves true when the API accepted it. */
  finish: () => Promise<boolean>;
  reopen: () => void;
  exitReview: () => void;
  retry: () => void;
};

export const OnboardingContext = createContext<OnboardingValue | null>(null);

export function useOnboarding(): OnboardingValue {
  const value = useContext(OnboardingContext);
  if (!value) {
    throw new Error("useOnboarding must be used inside an OnboardingProvider.");
  }
  return value;
}

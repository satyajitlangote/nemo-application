import { initialForm, type OnboardingState, type SectionAnswers, type SectionKey } from "../services/onboarding";
import { EMPTY_FORM, type OnboardingForm } from "../validation/onboardingSchemas";

/** The answers as the screens see them, plus the flow's progress. */
export type DataState = {
  form: OnboardingForm;
  completedSections: SectionKey[];
  completedAt: string | null;
};

export const EMPTY_DATA: DataState = { form: EMPTY_FORM, completedSections: [], completedAt: null };

export function applyState(state: OnboardingState, accountName: string): DataState {
  return {
    form: initialForm(state, accountName),
    completedSections: state.completedSections,
    completedAt: state.completedAt,
  };
}

export function sectionAnswers(form: OnboardingForm, section: SectionKey): SectionAnswers {
  if (section === "statement") return {};
  return form[section];
}

/** The server syncs a non-blank name to the account; mirror it locally. */
export function syncLocalName(answers: SectionAnswers, updateUserName: (name: string) => void): void {
  const personal = answers as { name?: string };
  const name = personal.name?.trim();
  if (name) updateUserName(name);
}

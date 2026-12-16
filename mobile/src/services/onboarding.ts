import { apiRequest } from "./api";
import { toInput, toState, type ServerState } from "./onboardingAnswers";
import {
  EMPTY_FORM,
  type ChallengesForm,
  type ExpensesForm,
  type FinancialForm,
  type FormSection,
  type GoalsForm,
  type IncomeForm,
  type OnboardingForm,
  type PersonalForm,
} from "../validation/onboardingSchemas";

export type SectionKey = FormSection | "statement";

export type SectionAnswers =
  | PersonalForm
  | IncomeForm
  | ExpensesForm
  | FinancialForm
  | GoalsForm
  | ChallengesForm
  | Record<string, never>;

export type OnboardingState = {
  form: OnboardingForm;
  completedSections: SectionKey[];
  completedAt: string | null;
};

export async function fetchOnboarding(): Promise<OnboardingState> {
  const result = await apiRequest<{ onboarding: ServerState }>("/api/onboarding");
  return toState(result.onboarding);
}

export async function saveOnboardingSection(
  section: SectionKey,
  answers: SectionAnswers,
  completed?: boolean,
): Promise<OnboardingState> {
  const result = await apiRequest<{ onboarding: ServerState }>(`/api/onboarding/${section}`, {
    method: "PUT",
    body: { answers: toInput(section, answers), completed },
  });
  return toState(result.onboarding);
}

export async function completeOnboarding(): Promise<OnboardingState> {
  const result = await apiRequest<{ onboarding: ServerState }>("/api/onboarding/complete", {
    method: "POST",
  });
  return toState(result.onboarding);
}

/** The starting answers: server state, with the account name as fallback. */
export function initialForm(state: OnboardingState, accountName: string): OnboardingForm {
  const form = state.form ?? EMPTY_FORM;
  if (form.personal.name === "" && accountName !== "") {
    return { ...form, personal: { ...form.personal, name: accountName } };
  }
  return form;
}

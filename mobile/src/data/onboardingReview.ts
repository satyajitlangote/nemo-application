import type { OnboardingParamList } from "../navigation/types";
import type { SectionKey } from "../services/onboarding";
import { formatRupeesInput } from "../theme/format";
import type {
  ChallengesForm,
  ExpensesForm,
  FinancialForm,
  GoalsForm,
  IncomeForm,
  OnboardingForm,
  PersonalForm,
} from "../validation/onboardingSchemas";
import {
  AGE_RANGE_LABELS,
  CHALLENGE_LABELS,
  EMPLOYMENT_LABELS,
  GOAL_LABELS,
  PAY_FREQUENCY_LABELS,
  PERIOD_LABELS,
  SOURCE_LABELS,
} from "./onboardingOptions";

// One line per section for the review screen. Statuses describe how complete
// the answers are; the text only echoes what the user typed (formatting,
// never arithmetic).

export type ReviewStatus = "done" | "partial" | "empty";
export type ReviewSummary = { status: ReviewStatus; text: string };

export const REVIEW_SECTIONS: { key: SectionKey; title: string; route: keyof OnboardingParamList }[] = [
  { key: "personal", title: "About you", route: "Personal" },
  { key: "income", title: "Income", route: "Income" },
  { key: "expenses", title: "Monthly expenses", route: "Expenses" },
  { key: "financial", title: "Savings & debt", route: "Financial" },
  { key: "goals", title: "Goals", route: "Goals" },
  { key: "challenges", title: "Challenges", route: "Challenges" },
  { key: "statement", title: "Bank statement", route: "Statement" },
];

const EXPENSE_KEYS: (keyof ExpensesForm)[] = [
  "housing",
  "groceries",
  "transportation",
  "utilities",
  "shopping",
  "entertainment",
  "subscriptions",
  "healthcare",
  "other",
];

function join(parts: (string | null | undefined)[]): string {
  return parts.filter((part): part is string => Boolean(part)).join(" · ");
}

function statusFor(completed: boolean, hasContent: boolean): ReviewStatus {
  if (completed) return "done";
  return hasContent ? "partial" : "empty";
}

function figure(text: string, suffix: string): string | null {
  const amount = formatRupeesInput(text);
  return amount ? `${amount} ${suffix}` : null;
}

function summarizePersonal(form: PersonalForm, completed: boolean): ReviewSummary {
  const text = join([
    form.name.trim(),
    form.ageRange ? AGE_RANGE_LABELS.get(form.ageRange) : null,
    form.employmentStatus ? EMPLOYMENT_LABELS.get(form.employmentStatus) : null,
    form.occupation.trim(),
  ]);
  return { status: statusFor(completed, text !== ""), text: text || "Nothing answered yet" };
}

function summarizeIncome(form: IncomeForm, completed: boolean): ReviewSummary {
  const amount = formatRupeesInput(form.amount);
  const period = form.period ? PERIOD_LABELS.get(form.period)?.toLowerCase() : null;
  const text = join([
    amount && period ? `${amount} ${period}` : amount,
    form.primarySource ? SOURCE_LABELS.get(form.primarySource) : null,
    form.additionalSources.length > 0 ? `+${form.additionalSources.length} extra source(s)` : null,
    form.payFrequency ? `${PAY_FREQUENCY_LABELS.get(form.payFrequency)} pay` : null,
  ]);
  return { status: statusFor(completed, text !== ""), text: text || "Not answered yet" };
}

function summarizeExpenses(form: ExpensesForm, completed: boolean): ReviewSummary {
  const known = EXPENSE_KEYS.filter((key) => form[key].trim() !== "").length;
  const text =
    known === EXPENSE_KEYS.length
      ? "All 9 categories answered"
      : `${known} of 9 answered · the rest stay unknown`;
  return { status: statusFor(completed, known > 0), text };
}

function summarizeFinancial(form: FinancialForm, completed: boolean): ReviewSummary {
  const text = join([
    figure(form.currentSavings, "saved"),
    figure(form.existingDebt, "owed"),
    figure(form.monthlyRepayment, "repayment/month"),
    figure(form.otherCommitments, "other commitments/month"),
  ]);
  return { status: statusFor(completed, text !== ""), text: text || "Not answered yet" };
}

function summarizeGoals(form: GoalsForm, completed: boolean): ReviewSummary {
  const labels = form.goals.map((goal) => GOAL_LABELS.get(goal) ?? goal);
  return { status: statusFor(completed, labels.length > 0), text: join(labels) || "None picked yet" };
}

function summarizeChallenges(form: ChallengesForm, completed: boolean): ReviewSummary {
  const labels = form.challenges.map((item) => CHALLENGE_LABELS.get(item) ?? item);
  return { status: statusFor(completed, labels.length > 0), text: join(labels) || "None flagged yet" };
}

function summarizeStatement(completed: boolean): ReviewSummary {
  return {
    status: statusFor(completed, false),
    text: completed ? "Marked done" : "Skipped — optional, add it any time",
  };
}

/** The review line for one section, driven by the live form state. */
export function summarizeSection(
  section: SectionKey,
  form: OnboardingForm,
  completed: boolean,
): ReviewSummary {
  if (section === "personal") return summarizePersonal(form.personal, completed);
  if (section === "income") return summarizeIncome(form.income, completed);
  if (section === "expenses") return summarizeExpenses(form.expenses, completed);
  if (section === "financial") return summarizeFinancial(form.financial, completed);
  if (section === "goals") return summarizeGoals(form.goals, completed);
  if (section === "challenges") return summarizeChallenges(form.challenges, completed);
  return summarizeStatement(completed);
}

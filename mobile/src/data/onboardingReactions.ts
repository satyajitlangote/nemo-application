import { formatRupeesInput } from "../theme/format";
import type {
  ChallengesForm,
  ExpensesForm,
  FinancialForm,
  GoalsForm,
  IncomeForm,
  PersonalForm,
} from "../validation/onboardingSchemas";
import {
  EMPLOYMENT_LABELS,
  GOAL_LABELS,
  CHALLENGE_LABELS,
  SOURCE_LABELS,
} from "./onboardingOptions";

// Nemo's live reaction to what the user is typing. Templates only: Nemo
// repeats the user's own figures and never invents one.

const EXPENSE_LABELS: Record<keyof ExpensesForm, string> = {
  housing: "Housing",
  groceries: "Groceries",
  transportation: "Transportation",
  utilities: "Utilities",
  shopping: "Shopping",
  entertainment: "Entertainment",
  subscriptions: "Subscriptions",
  healthcare: "Healthcare",
  other: "Other",
};

const inr = formatRupeesInput;

const EXPENSE_KEYS = Object.keys(EXPENSE_LABELS) as (keyof ExpensesForm)[];

export function reactionForPersonal(form: PersonalForm): string {
  const name = form.name.trim();
  if (name) return `Hi ${name} — let's put the basics in place.`;
  if (form.employmentStatus) {
    const label = EMPLOYMENT_LABELS.get(form.employmentStatus) ?? "Working";
    return `${label} — good, Nemo will plan around that rhythm.`;
  }
  if (form.occupation.trim()) return `${form.occupation.trim()} — noted.`;
  if (form.ageRange) return "Age range noted — it shapes the plan's time horizon.";
  return "A few basics so Nemo knows where you're starting from.";
}

export function reactionForIncome(form: IncomeForm): string {
  const amount = inr(form.amount);
  if (amount && form.period === "ANNUAL") {
    return `${amount} a year — Nemo will plan month by month from that.`;
  }
  if (amount) return `${amount} a month — that's the baseline we'll plan around.`;
  if (form.primarySource) {
    const label = SOURCE_LABELS.get(form.primarySource) ?? "Income";
    return `${label} as the main source — steady or lumpy, Nemo will even it out.`;
  }
  if (form.payFrequency) {
    return `${form.payFrequency.charAt(0)}${form.payFrequency.slice(1).toLowerCase()} paydays — budgets will run between them.`;
  }
  if (form.additionalSources.length > 0) {
    return `${form.additionalSources.length} extra source${form.additionalSources.length > 1 ? "s" : ""} — nice spread.`;
  }
  return "What comes in each month? Blank is fine if you're not sure.";
}

export function reactionForExpenses(form: ExpensesForm): string {
  const answered = EXPENSE_KEYS.filter((key) => form[key].trim() !== "");
  if (answered.length === EXPENSE_KEYS.length) {
    return "All nine categories — your monthly estimate will be solid.";
  }
  if (answered.length > 0) {
    return `${answered.length} of 9 categories down. Blanks stay unknown, never zero.`;
  }
  if (form.housing.trim()) return "Housing first — usually the biggest line.";
  return "Add what you know. Leave the rest blank — blank means unknown, not zero.";
}

export function reactionForFinancial(form: FinancialForm): string {
  const savings = inr(form.currentSavings);
  if (savings) return `${savings} saved — that's a buffer to build on.`;
  const debt = inr(form.existingDebt);
  if (debt) return `${debt} owed — Nemo will map a way down from it.`;
  const repayment = inr(form.monthlyRepayment);
  if (repayment) return `${repayment} a month in repayments — noted.`;
  const commitments = inr(form.otherCommitments);
  if (commitments) return `${commitments} a month in other commitments — noted.`;
  return "Whatever you know here helps. Blank is perfectly fine.";
}

export function reactionForGoals(form: GoalsForm): string {
  const count = form.goals.length;
  if (count === 0) return "Pick what matters most — you can change this later.";
  const first = GOAL_LABELS.get(form.goals[0])?.toLowerCase() ?? "your goal";
  if (count === 1) return `${count} goal: ${first}. Nemo will keep it in view.`;
  return `${count} goals chosen — Nemo will keep ${first} and the rest in view.`;
}

export function reactionForChallenges(form: ChallengesForm): string {
  const count = form.challenges.length;
  if (count === 0) return "What usually gets in the way? Nemo will watch for it.";
  if (form.challenges.includes("NO_PLAN")) return "No plan yet? That's exactly what this is.";
  const labels = form.challenges.map((value) => CHALLENGE_LABELS.get(value) ?? value);
  return `${count} flagged — Nemo will watch for ${labels.slice(0, 2).join(" and ").toLowerCase()}.`;
}

export const STATEMENT_REACTION =
  "Optional — connect a bank statement whenever you're ready.";

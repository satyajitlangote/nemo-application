import type {
  AgeRange,
  Challenge,
  EmploymentStatus,
  Goal,
  IncomeSource,
  PayFrequency,
  Period,
} from "../data/onboardingOptions";
import type {
  ExpensesForm,
  FinancialForm,
  IncomeForm,
  OnboardingForm,
} from "../validation/onboardingSchemas";
import type { OnboardingState, SectionAnswers, SectionKey } from "./onboarding";

// The API's stored shape: money as integer paise, blanks as null. This file
// converts it to and from the rupee-string form the screens hold.
type ServerAnswers = {
  personal?: {
    name: string | null;
    ageRange: AgeRange | null;
    employmentStatus: EmploymentStatus | null;
    occupation: string | null;
  };
  income?: {
    amountPaise: number | null;
    period: Period | null;
    primarySource: IncomeSource | null;
    additionalSources: IncomeSource[];
    payFrequency: PayFrequency | null;
  };
  expenses?: Record<ExpenseKey, number | null>;
  financial?: {
    currentSavingsPaise: number | null;
    existingDebtPaise: number | null;
    monthlyRepaymentPaise: number | null;
    otherCommitmentsPaise: number | null;
  };
  goals?: { goals: Goal[] };
  challenges?: { challenges: Challenge[] };
};

type ServerState = {
  answers: ServerAnswers;
  completedSections: SectionKey[];
  completedAt: string | null;
};

type ExpenseKey = keyof ExpensesForm;

const EXPENSE_KEYS: ExpenseKey[] = [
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

/** paise -> the text an input shows, e.g. 1500000 -> "15000". */
function paiseToText(paise: number | null | undefined): string {
  if (paise == null) return "";
  return String(paise / 100);
}

/** The text an input holds -> the rupee number the API accepts. */
function textToRupees(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

function toForm(answers: ServerAnswers): OnboardingForm {
  const expenses = {} as ExpensesForm;
  for (const key of EXPENSE_KEYS) {
    expenses[key] = paiseToText(answers.expenses?.[key]);
  }

  return {
    personal: {
      name: answers.personal?.name ?? "",
      ageRange: answers.personal?.ageRange ?? null,
      employmentStatus: answers.personal?.employmentStatus ?? null,
      occupation: answers.personal?.occupation ?? "",
    },
    income: {
      amount: paiseToText(answers.income?.amountPaise),
      period: answers.income?.period ?? null,
      primarySource: answers.income?.primarySource ?? null,
      additionalSources: answers.income?.additionalSources ?? [],
      payFrequency: answers.income?.payFrequency ?? null,
    },
    expenses,
    financial: {
      currentSavings: paiseToText(answers.financial?.currentSavingsPaise),
      existingDebt: paiseToText(answers.financial?.existingDebtPaise),
      monthlyRepayment: paiseToText(answers.financial?.monthlyRepaymentPaise),
      otherCommitments: paiseToText(answers.financial?.otherCommitmentsPaise),
    },
    goals: { goals: answers.goals?.goals ?? [] },
    challenges: { challenges: answers.challenges?.challenges ?? [] },
  };
}

export function toState(server: ServerState): OnboardingState {
  return {
    form: toForm(server.answers ?? {}),
    completedSections: server.completedSections ?? [],
    completedAt: server.completedAt ?? null,
  };
}

/** Turns the form slice for a section into the API's rupee input. */
export function toInput(section: SectionKey, answers: SectionAnswers): unknown {
  if (section === "income") {
    const form = answers as IncomeForm;
    return { ...form, amount: textToRupees(form.amount) };
  }
  if (section === "expenses") {
    const form = answers as Partial<ExpensesForm>;
    const input: Record<string, number | null> = {};
    for (const key of EXPENSE_KEYS) input[key] = textToRupees(form[key] ?? "");
    return input;
  }
  if (section === "financial") {
    const form = answers as FinancialForm;
    return {
      currentSavings: textToRupees(form.currentSavings),
      existingDebt: textToRupees(form.existingDebt),
      monthlyRepayment: textToRupees(form.monthlyRepayment),
      otherCommitments: textToRupees(form.otherCommitments),
    };
  }
  return answers;
}

export type { ServerState };

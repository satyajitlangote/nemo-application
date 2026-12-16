import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { rupeesToPaise, sumPaise, toMonthlyPaise } from "./money.service.js";
import {
  SECTION_KEYS,
  type ChallengesInput,
  type ExpensesInput,
  type FinancialInput,
  type GoalsInput,
  type IncomeInput,
  type PersonalInput,
  type SectionInput,
  type SectionKey,
} from "../validation/onboarding.schema.js";

// Stored shapes: money is always paise here. A null field means the user told
// us nothing about it - blank is unknown, never zero.
type PersonalStored = {
  name: string | null;
  ageRange: PersonalInput["ageRange"];
  employmentStatus: PersonalInput["employmentStatus"];
  occupation: string | null;
};

type IncomeStored = {
  amountPaise: number | null;
  period: IncomeInput["period"];
  primarySource: IncomeInput["primarySource"];
  additionalSources: IncomeInput["additionalSources"];
  payFrequency: IncomeInput["payFrequency"];
};

type ExpensesStored = {
  housingPaise: number | null;
  groceriesPaise: number | null;
  transportationPaise: number | null;
  utilitiesPaise: number | null;
  shoppingPaise: number | null;
  entertainmentPaise: number | null;
  subscriptionsPaise: number | null;
  healthcarePaise: number | null;
  otherPaise: number | null;
};

type FinancialStored = {
  currentSavingsPaise: number | null;
  existingDebtPaise: number | null;
  monthlyRepaymentPaise: number | null;
  otherCommitmentsPaise: number | null;
};

export type OnboardingAnswers = {
  personal?: PersonalStored;
  income?: IncomeStored;
  expenses?: ExpensesStored;
  financial?: FinancialStored;
  goals?: GoalsInput;
  challenges?: ChallengesInput;
  statement?: Record<string, never>;
};

export type OnboardingState = {
  answers: OnboardingAnswers;
  completedSections: SectionKey[];
  completedAt: string | null;
};

type Row = {
  answers: unknown;
  completedSections: string[];
  completedAt: Date | null;
};

const EXPENSE_KEYS: (keyof ExpensesStored)[] = [
  "housingPaise",
  "groceriesPaise",
  "transportationPaise",
  "utilitiesPaise",
  "shoppingPaise",
  "entertainmentPaise",
  "subscriptionsPaise",
  "healthcarePaise",
  "otherPaise",
];

function toPaiseOrNull(rupees: number | null | undefined): number | null {
  return rupees == null ? null : rupeesToPaise(rupees);
}

function toState(row: Row): OnboardingState {
  return {
    answers: row.answers as OnboardingAnswers,
    completedSections: row.completedSections as SectionKey[],
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
  };
}

/** Null means profile setup has not been finished yet. */
export async function getOnboarding(userId: string): Promise<OnboardingState> {
  const row = await prisma.onboarding.findUnique({ where: { userId } });
  if (!row) return { answers: {}, completedSections: [], completedAt: null };
  return toState(row);
}

/**
 * Saves one section without touching the others (autosave), converts any
 * rupee amounts to paise, and records whether the user finished or skipped
 * the section. `completed === undefined` keeps the previous status.
 */
export async function saveSection(
  userId: string,
  section: SectionKey,
  input: SectionInput,
  completed?: boolean,
): Promise<OnboardingState> {
  const stored = storeSection(section, input);

  const row = await prisma.$transaction(async (tx) => {
    const existing = await tx.onboarding.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
    const answers = { ...(existing.answers as OnboardingAnswers), [section]: stored };
    const completedSections = applyCompletion(existing.completedSections, section, completed);

    if (section === "personal") await syncName(tx, userId, (stored as PersonalStored).name);
    if (section === "income" || section === "expenses") {
      await syncFinancialProfile(tx, userId, answers);
    }

    return tx.onboarding.update({
      where: { userId },
      data: { answers: answers as Prisma.InputJsonObject, completedSections },
    });
  });

  return toState(row);
}

/** Marks the flow finished (first time only) and writes the estimate row. */
export async function completeOnboarding(userId: string): Promise<OnboardingState> {
  const row = await prisma.$transaction(async (tx) => {
    const existing = await tx.onboarding.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
    await syncFinancialProfile(tx, userId, existing.answers as OnboardingAnswers);
    return tx.onboarding.update({
      where: { userId },
      data: { completedAt: existing.completedAt ?? new Date() },
    });
  });

  return toState(row);
}

function applyCompletion(
  current: string[],
  section: SectionKey,
  completed: boolean | undefined,
): string[] {
  if (completed === undefined) return current;
  const done = new Set(current);
  if (completed) done.add(section);
  else done.delete(section);
  return SECTION_KEYS.filter((key) => done.has(key));
}

function storeSection(section: SectionKey, input: SectionInput): unknown {
  if (section === "personal") return storePersonal(input as PersonalInput);
  if (section === "income") return storeIncome(input as IncomeInput);
  if (section === "expenses") return storeExpenses(input as ExpensesInput);
  if (section === "financial") return storeFinancial(input as FinancialInput);
  return input; // goals, challenges and statement hold no money
}

function storePersonal(input: PersonalInput): PersonalStored {
  return {
    name: input.name ?? null,
    ageRange: input.ageRange ?? null,
    employmentStatus: input.employmentStatus ?? null,
    occupation: input.occupation ?? null,
  };
}

function storeIncome(input: IncomeInput): IncomeStored {
  return {
    amountPaise: toPaiseOrNull(input.amount),
    period: input.period ?? null,
    primarySource: input.primarySource ?? null,
    additionalSources: input.additionalSources ?? [],
    payFrequency: input.payFrequency ?? null,
  };
}

function storeExpenses(input: ExpensesInput): ExpensesStored {
  return {
    housingPaise: toPaiseOrNull(input.housing),
    groceriesPaise: toPaiseOrNull(input.groceries),
    transportationPaise: toPaiseOrNull(input.transportation),
    utilitiesPaise: toPaiseOrNull(input.utilities),
    shoppingPaise: toPaiseOrNull(input.shopping),
    entertainmentPaise: toPaiseOrNull(input.entertainment),
    subscriptionsPaise: toPaiseOrNull(input.subscriptions),
    healthcarePaise: toPaiseOrNull(input.healthcare),
    otherPaise: toPaiseOrNull(input.other),
  };
}

function storeFinancial(input: FinancialInput): FinancialStored {
  return {
    currentSavingsPaise: toPaiseOrNull(input.currentSavings),
    existingDebtPaise: toPaiseOrNull(input.existingDebt),
    monthlyRepaymentPaise: toPaiseOrNull(input.monthlyRepayment),
    otherCommitmentsPaise: toPaiseOrNull(input.otherCommitments),
  };
}

async function syncName(tx: Prisma.TransactionClient, userId: string, name: string | null) {
  if (name) await tx.user.update({ where: { id: userId }, data: { name } });
}

/**
 * Keeps the month-total estimate in step with onboarding answers. The row is
 * only created once something is actually known, so "nothing answered" never
 * becomes "everything is zero".
 */
async function syncFinancialProfile(
  tx: Prisma.TransactionClient,
  userId: string,
  answers: OnboardingAnswers,
): Promise<void> {
  const incomePaise = monthlyIncomePaise(answers.income);
  const expensePaise = monthlyExpensePaise(answers.expenses);
  const frequency = answers.income?.payFrequency ?? null;

  if (incomePaise == null && expensePaise == null) {
    const existing = await tx.financialProfile.findUnique({ where: { userId } });
    if (!existing) return;
  }

  await tx.financialProfile.upsert({
    where: { userId },
    create: {
      userId,
      monthlyIncomePaise: incomePaise,
      monthlyExpensePaise: expensePaise,
      incomeFrequency: frequency ?? "MONTHLY",
    },
    update: {
      monthlyIncomePaise: incomePaise,
      monthlyExpensePaise: expensePaise,
      ...(frequency ? { incomeFrequency: frequency } : {}),
    },
  });
}

function monthlyIncomePaise(income: IncomeStored | undefined): number | null {
  if (!income || income.amountPaise == null) return null;
  // The figure is labelled monthly or annual by the user; pay frequency only
  // describes the payday rhythm, so it never scales the amount twice.
  if (income.period === "ANNUAL") return toMonthlyPaise(income.amountPaise, "YEARLY");
  return income.amountPaise;
}

function monthlyExpensePaise(expenses: ExpensesStored | undefined): number | null {
  if (!expenses) return null;
  const known = EXPENSE_KEYS.map((key) => expenses[key]).filter(
    (value): value is number => value != null,
  );
  // One blank category means the total is unknown - we never add a blank in
  // as zero.
  if (known.length !== EXPENSE_KEYS.length) return null;
  return sumPaise(known);
}

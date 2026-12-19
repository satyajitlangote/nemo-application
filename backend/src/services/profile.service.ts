import { prisma } from "../lib/prisma.js";
import type { UpdateFinancialInput } from "../validation/profile.schema.js";

export type FinancialProfileView = {
  currency: string;
  monthlyIncomePaise: number | null;
  monthlyExpensePaise: number | null;
  incomeFrequency: string;
};

/** No row yet means nothing is known: nulls and the schema defaults. */
const EMPTY_VIEW: FinancialProfileView = {
  currency: "INR",
  monthlyIncomePaise: null,
  monthlyExpensePaise: null,
  incomeFrequency: "MONTHLY",
};

type ProfileRow = {
  currency: string;
  monthlyIncomePaise: number | null;
  monthlyExpensePaise: number | null;
  incomeFrequency: string;
};

function toView(row: ProfileRow): FinancialProfileView {
  return {
    currency: row.currency,
    monthlyIncomePaise: row.monthlyIncomePaise,
    monthlyExpensePaise: row.monthlyExpensePaise,
    incomeFrequency: row.incomeFrequency,
  };
}

/** Rupees to whole paise; a provided blank stays unknown, not zero. */
function toPaiseOrNull(rupees: number | null | undefined): number | null {
  if (rupees === null || rupees === undefined) {
    return rupees ?? null;
  }
  return Math.round(rupees * 100);
}

export async function getFinancialProfile(userId: string): Promise<FinancialProfileView> {
  const row = await prisma.financialProfile.findUnique({ where: { userId } });
  return row ? toView(row) : { ...EMPTY_VIEW };
}

/**
 * Partial update: omitted fields keep their value, an explicit null clears
 * it back to unknown. The row is only created once something is actually
 * known, so an empty form never turns "nothing answered" into "all zero".
 */
export async function updateFinancialProfile(
  userId: string,
  input: UpdateFinancialInput,
): Promise<FinancialProfileView> {
  const existing = await prisma.financialProfile.findUnique({ where: { userId } });

  const income =
    input.monthlyIncome !== undefined ? toPaiseOrNull(input.monthlyIncome) : (existing?.monthlyIncomePaise ?? null);
  const expense =
    input.monthlyExpense !== undefined
      ? toPaiseOrNull(input.monthlyExpense)
      : (existing?.monthlyExpensePaise ?? null);
  const frequency = input.incomeFrequency ?? existing?.incomeFrequency ?? EMPTY_VIEW.incomeFrequency;

  if (!existing && income === null && expense === null && input.incomeFrequency === undefined) {
    return { ...EMPTY_VIEW };
  }

  if (existing) {
    await prisma.financialProfile.update({
      where: { userId },
      data: {
        monthlyIncomePaise: income,
        monthlyExpensePaise: expense,
        incomeFrequency: frequency,
      },
    });
  } else {
    await prisma.financialProfile.create({
      data: {
        userId,
        monthlyIncomePaise: income,
        monthlyExpensePaise: expense,
        incomeFrequency: frequency,
      },
    });
  }

  return getFinancialProfile(userId);
}

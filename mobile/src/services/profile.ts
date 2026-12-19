import { apiRequest } from "./api";
import type { IncomeFrequency } from "./incomeSources";

// The profile's monthly money estimates. Rupees in the form, paise over
// the wire; a blank field is unknown and travels as null, never zero.

export type FinancialProfileView = {
  currency: string;
  monthlyIncomePaise: number | null;
  monthlyExpensePaise: number | null;
  incomeFrequency: string;
};

export type FinancialProfilePatch = {
  monthlyIncome?: number | null;
  monthlyExpense?: number | null;
  incomeFrequency?: IncomeFrequency;
};

export async function fetchFinancialProfile(): Promise<FinancialProfileView> {
  const result = await apiRequest<{ profile: FinancialProfileView }>("/api/profile/financial");
  return result.profile;
}

export async function saveFinancialProfile(
  patch: FinancialProfilePatch,
): Promise<FinancialProfileView> {
  const result = await apiRequest<{ profile: FinancialProfileView }>("/api/profile/financial", {
    method: "PATCH",
    body: patch,
  });
  return result.profile;
}

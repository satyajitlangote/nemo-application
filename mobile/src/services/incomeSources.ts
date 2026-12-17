import { apiRequest } from "./api";

// Recurring income definitions: amount, source and frequency. The API
// converts rupees to paise and reports the monthly equivalent itself, so
// the app never does money math.

export type IncomeFrequency = "WEEKLY" | "FORTNIGHTLY" | "MONTHLY" | "YEARLY";

export type IncomeSourceDto = {
  id: string;
  name: string;
  amountPaise: number;
  frequency: IncomeFrequency;
  isPrimary: boolean;
  monthlyPaise: number;
};

export type IncomeSourceInput = {
  name: string;
  amount: number;
  frequency: IncomeFrequency;
  isPrimary?: boolean;
};

export async function fetchIncomeSources(): Promise<IncomeSourceDto[]> {
  const result = await apiRequest<{ incomeSources: IncomeSourceDto[] }>("/api/income-sources");
  return result.incomeSources;
}

export async function createIncomeSource(input: IncomeSourceInput): Promise<IncomeSourceDto> {
  const result = await apiRequest<{ incomeSource: IncomeSourceDto }>("/api/income-sources", {
    method: "POST",
    body: input,
  });
  return result.incomeSource;
}

export async function updateIncomeSource(
  id: string,
  input: Partial<IncomeSourceInput>,
): Promise<IncomeSourceDto> {
  const result = await apiRequest<{ incomeSource: IncomeSourceDto }>(`/api/income-sources/${id}`, {
    method: "PUT",
    body: input,
  });
  return result.incomeSource;
}

export async function deleteIncomeSource(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/income-sources/${id}`, { method: "DELETE" });
}

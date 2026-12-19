import { apiRequest } from "./api";

// Demo helper: ask the server to replace this account's money data with
// the ready-made sample set. The counts come back so the confirmation
// can say exactly what landed.

export type SampleDataCounts = {
  incomeSources: number;
  transactions: number;
  budgets: number;
  goals: number;
  contributions: number;
};

/** The server's demo rule: the email's local part starts with "demo". */
export function isDemoAccount(email: string | undefined): boolean {
  return (email ?? "").split("@")[0].toLowerCase().startsWith("demo");
}

export async function loadSampleData(): Promise<SampleDataCounts> {
  const result = await apiRequest<{ counts: SampleDataCounts }>("/api/demo/sample-data", {
    method: "POST",
  });
  return result.counts;
}

import { apiRequest } from "./api";

// Money crosses this boundary as rupees on the way in (the API converts to
// paise) and integer paise on the way out (the UI formats it).

export type TransactionType = "EXPENSE" | "INCOME";

export type TransactionDto = {
  id: string;
  type: TransactionType;
  category: string;
  amountPaise: number;
  note: string | null;
  /** YYYY-MM-DD. */
  occurredOn: string;
  status: string;
};

export type TransactionListQuery = {
  type?: TransactionType;
  category?: string;
  from?: string;
  to?: string;
  q?: string;
  page: number;
  pageSize: number;
};

export type TransactionPage = {
  items: TransactionDto[];
  page: number;
  pageSize: number;
  total: number;
  hasMore: boolean;
};

export type ExpenseInput = {
  amount: number;
  category: string;
  date: string;
  description?: string;
};

function queryString(params: Record<string, string | number | undefined>): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
  }
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

export async function fetchTransactions(query: TransactionListQuery): Promise<TransactionPage> {
  return apiRequest<TransactionPage>(`/api/transactions${queryString(query)}`);
}

export async function createExpense(input: ExpenseInput): Promise<TransactionDto> {
  const result = await apiRequest<{ transaction: TransactionDto }>("/api/transactions", {
    method: "POST",
    body: input,
  });
  return result.transaction;
}

export async function updateTransaction(
  id: string,
  input: Partial<ExpenseInput>,
): Promise<TransactionDto> {
  const result = await apiRequest<{ transaction: TransactionDto }>(`/api/transactions/${id}`, {
    method: "PUT",
    body: input,
  });
  return result.transaction;
}

export async function deleteTransaction(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/transactions/${id}`, { method: "DELETE" });
}

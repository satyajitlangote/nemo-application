import { useCallback } from "react";
import {
  createIncomeSource as createIncomeSourceRequest,
  deleteIncomeSource as deleteIncomeSourceRequest,
  updateIncomeSource as updateIncomeSourceRequest,
  type IncomeSourceDto,
  type IncomeSourceInput,
} from "../services/incomeSources";
import {
  createExpense as createExpenseRequest,
  deleteTransaction as deleteTransactionRequest,
  updateTransaction as updateTransactionRequest,
  type ExpenseInput,
  type TransactionDto,
} from "../services/transactions";
import { useDataVersion } from "./data-version-context";

export type MoneyMutations = {
  createExpense: (input: ExpenseInput) => Promise<TransactionDto>;
  updateExpense: (id: string, input: Partial<ExpenseInput>) => Promise<TransactionDto>;
  removeExpense: (id: string) => Promise<void>;
  createIncomeSource: (input: IncomeSourceInput) => Promise<IncomeSourceDto>;
  updateIncomeSource: (id: string, input: Partial<IncomeSourceInput>) => Promise<IncomeSourceDto>;
  removeIncomeSource: (id: string) => Promise<void>;
};

/**
 * Every write the money screens make. Each one bumps the shared data
 * version after the API accepts it, so a successful change is what
 * refreshes the dashboard, budgets and lists - failures change nothing.
 */
export function useMoneyMutations(): MoneyMutations {
  const { bumpDataVersion } = useDataVersion();

  const createExpense = useCallback(
    async (input: ExpenseInput) => {
      const created = await createExpenseRequest(input);
      bumpDataVersion();
      return created;
    },
    [bumpDataVersion],
  );

  const updateExpense = useCallback(
    async (id: string, input: Partial<ExpenseInput>) => {
      const updated = await updateTransactionRequest(id, input);
      bumpDataVersion();
      return updated;
    },
    [bumpDataVersion],
  );

  const removeExpense = useCallback(
    async (id: string) => {
      await deleteTransactionRequest(id);
      bumpDataVersion();
    },
    [bumpDataVersion],
  );

  const createIncomeSource = useCallback(
    async (input: IncomeSourceInput) => {
      const created = await createIncomeSourceRequest(input);
      bumpDataVersion();
      return created;
    },
    [bumpDataVersion],
  );

  const updateIncomeSource = useCallback(
    async (id: string, input: Partial<IncomeSourceInput>) => {
      const updated = await updateIncomeSourceRequest(id, input);
      bumpDataVersion();
      return updated;
    },
    [bumpDataVersion],
  );

  const removeIncomeSource = useCallback(
    async (id: string) => {
      await deleteIncomeSourceRequest(id);
      bumpDataVersion();
    },
    [bumpDataVersion],
  );

  return {
    createExpense,
    updateExpense,
    removeExpense,
    createIncomeSource,
    updateIncomeSource,
    removeIncomeSource,
  };
}

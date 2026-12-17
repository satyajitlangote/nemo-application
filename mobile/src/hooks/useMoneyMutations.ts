import { useMemo } from "react";
import {
  createIncomeSource as createIncomeSourceRequest,
  deleteIncomeSource as deleteIncomeSourceRequest,
  updateIncomeSource as updateIncomeSourceRequest,
  type IncomeSourceDto,
  type IncomeSourceInput,
} from "../services/incomeSources";
import {
  createBudget as createBudgetRequest,
  deleteBudget as deleteBudgetRequest,
  updateBudget as updateBudgetRequest,
  type BudgetInput,
  type BudgetView,
} from "../services/budgets";
import {
  createExpense as createExpenseRequest,
  deleteTransaction as deleteTransactionRequest,
  updateTransaction as updateTransactionRequest,
  type ExpenseInput,
  type TransactionDto,
} from "../services/transactions";
import { useBumpedMutation } from "./useBumpedMutation";

export type MoneyMutations = {
  createExpense: (input: ExpenseInput) => Promise<TransactionDto>;
  updateExpense: (id: string, input: Partial<ExpenseInput>) => Promise<TransactionDto>;
  removeExpense: (id: string) => Promise<void>;
  createIncomeSource: (input: IncomeSourceInput) => Promise<IncomeSourceDto>;
  updateIncomeSource: (id: string, input: Partial<IncomeSourceInput>) => Promise<IncomeSourceDto>;
  removeIncomeSource: (id: string) => Promise<void>;
  createBudget: (input: BudgetInput) => Promise<BudgetView>;
  updateBudget: (id: string, input: Partial<BudgetInput>) => Promise<BudgetView>;
  removeBudget: (id: string) => Promise<void>;
};

/**
 * Every write the money screens make. Each one bumps the shared data
 * version after the API accepts it, so a successful change is what
 * refreshes the dashboard, budgets and lists - failures change nothing.
 */
export function useMoneyMutations(): MoneyMutations {
  const run = useBumpedMutation();

  return useMemo(
    () => ({
      createExpense: (input: ExpenseInput) => run(() => createExpenseRequest(input)),
      updateExpense: (id: string, input: Partial<ExpenseInput>) =>
        run(() => updateTransactionRequest(id, input)),
      removeExpense: (id: string) => run(() => deleteTransactionRequest(id)),
      createIncomeSource: (input: IncomeSourceInput) => run(() => createIncomeSourceRequest(input)),
      updateIncomeSource: (id: string, input: Partial<IncomeSourceInput>) =>
        run(() => updateIncomeSourceRequest(id, input)),
      removeIncomeSource: (id: string) => run(() => deleteIncomeSourceRequest(id)),
      createBudget: (input: BudgetInput) => run(() => createBudgetRequest(input)),
      updateBudget: (id: string, input: Partial<BudgetInput>) =>
        run(() => updateBudgetRequest(id, input)),
      removeBudget: (id: string) => run(() => deleteBudgetRequest(id)),
    }),
    [run],
  );
}

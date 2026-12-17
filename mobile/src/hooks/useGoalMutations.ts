import { useMemo } from "react";
import {
  addContribution as addContributionRequest,
  createGoal as createGoalRequest,
  deleteContribution as deleteContributionRequest,
  deleteGoal as deleteGoalRequest,
  updateGoal as updateGoalRequest,
  type ContributionInput,
  type GoalDto,
  type GoalInput,
} from "../services/goals";
import { useBumpedMutation } from "./useBumpedMutation";

export type GoalMutations = {
  createGoal: (input: GoalInput) => Promise<GoalDto>;
  updateGoal: (id: string, input: Partial<GoalInput>) => Promise<GoalDto>;
  removeGoal: (id: string) => Promise<void>;
  /** Returns the refreshed goal so a completion can be spotted at once. */
  addContribution: (goalId: string, input: ContributionInput) => Promise<GoalDto>;
  removeContribution: (id: string) => Promise<void>;
};

/**
 * Every write the goals screens make. Like the money mutations, each one
 * bumps the shared data version only after the API accepts the change.
 */
export function useGoalMutations(): GoalMutations {
  const run = useBumpedMutation();

  return useMemo(
    () => ({
      createGoal: (input: GoalInput) => run(() => createGoalRequest(input)),
      updateGoal: (id: string, input: Partial<GoalInput>) => run(() => updateGoalRequest(id, input)),
      removeGoal: (id: string) => run(() => deleteGoalRequest(id)),
      addContribution: (goalId: string, input: ContributionInput) =>
        run(() => addContributionRequest(goalId, input)),
      removeContribution: (id: string) => run(() => deleteContributionRequest(id)),
    }),
    [run],
  );
}

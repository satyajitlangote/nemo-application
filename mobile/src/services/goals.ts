import { apiRequest } from "./api";

// Savings goals and the contributions made to them. Targets and amounts
// arrive in rupees; every paise figure below is computed by the API.

export type ContributionDto = {
  id: string;
  amountPaise: number;
  /** "YYYY-MM" the money was set aside in. */
  month: string;
};

export type GoalDto = {
  id: string;
  name: string;
  targetPaise: number;
  /** Planned amount per month, or null when no plan was set. */
  monthlyPaise: number | null;
  /** Deadline month, or null when there is no deadline. */
  targetMonth: string | null;
  contributedPaise: number;
  /** target - contributed; negative once the goal is met. */
  remainingPaise: number;
  /** contributed / target, from the server; 1 when complete. */
  progress: number;
  completed: boolean;
  contributions: ContributionDto[];
};

export type GoalInput = {
  name: string;
  /** Rupees; the API converts to paise. */
  target: number;
  /** null clears the deadline on an edit; absent leaves it alone. */
  targetMonth?: string | null;
  /** Rupees per month; null clears the plan. */
  monthly?: number | null;
};

export type ContributionInput = {
  amount: number;
  month?: string;
};

export async function fetchGoals(): Promise<GoalDto[]> {
  const result = await apiRequest<{ goals: GoalDto[] }>("/api/goals");
  return result.goals;
}

export async function fetchGoal(id: string): Promise<GoalDto> {
  const result = await apiRequest<{ goal: GoalDto }>(`/api/goals/${id}`);
  return result.goal;
}

export async function createGoal(input: GoalInput): Promise<GoalDto> {
  const result = await apiRequest<{ goal: GoalDto }>("/api/goals", { method: "POST", body: input });
  return result.goal;
}

export async function updateGoal(id: string, input: Partial<GoalInput>): Promise<GoalDto> {
  const result = await apiRequest<{ goal: GoalDto }>(`/api/goals/${id}`, {
    method: "PUT",
    body: input,
  });
  return result.goal;
}

export async function deleteGoal(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/goals/${id}`, { method: "DELETE" });
}

/** Adds money to a goal and returns the goal as it now stands. */
export async function addContribution(goalId: string, input: ContributionInput): Promise<GoalDto> {
  const result = await apiRequest<{ goal: GoalDto }>(`/api/goals/${goalId}/contributions`, {
    method: "POST",
    body: input,
  });
  return result.goal;
}

export async function deleteContribution(id: string): Promise<void> {
  await apiRequest<{ ok: boolean }>(`/api/goals/contributions/${id}`, { method: "DELETE" });
}

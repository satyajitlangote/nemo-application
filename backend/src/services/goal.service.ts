import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { currentUtcMonth } from "../lib/month.js";
import { goalHealth, rupeesToPaise, sumPaise } from "./money.service.js";
import type { CreateContributionInput, CreateGoalInput, UpdateGoalInput } from "../validation/goal.schema.js";

/** One entry of money set aside: "YYYY-MM" is the month it was saved in. */
type ContributionDto = { id: string; amountPaise: number; month: string };

export type GoalDto = {
  id: string;
  name: string;
  targetPaise: number;
  /** Planned amount per month, or null when the user set no plan. */
  monthlyPaise: number | null;
  /** Deadline month, or null when there is no deadline. */
  targetMonth: string | null;
  contributedPaise: number;
  /** target - contributed; negative once the goal is met. */
  remainingPaise: number;
  /** contributed / target, decided by the server; 1 when complete. */
  progress: number;
  completed: boolean;
  contributions: ContributionDto[];
};

type GoalRow = {
  id: string;
  name: string;
  targetPaise: number;
  monthlyContributionPaise: number | null;
  targetMonth: string | null;
};

type ContributionRow = ContributionDto & { goalId: string };

function toDto(row: GoalRow, rows: ContributionRow[]): GoalDto {
  const contributedPaise = sumPaise(rows.map((entry) => entry.amountPaise));
  const health = goalHealth(row.targetPaise, contributedPaise);
  return {
    id: row.id,
    name: row.name,
    targetPaise: row.targetPaise,
    monthlyPaise: row.monthlyContributionPaise,
    targetMonth: row.targetMonth,
    contributedPaise,
    remainingPaise: row.targetPaise - contributedPaise,
    progress: health.progress,
    completed: health.completed,
    contributions: rows.map(({ id, amountPaise, month }) => ({ id, amountPaise, month })),
  };
}

/** One query for every contribution the user has, grouped by goal in JS. */
async function contributionsByGoal(userId: string): Promise<Map<string, ContributionRow[]>> {
  const rows = await prisma.savingsContribution.findMany({
    where: { userId },
    orderBy: [{ month: "desc" }, { createdAt: "desc" }],
  });
  const grouped = new Map<string, ContributionRow[]>();
  for (const row of rows) {
    const bucket = grouped.get(row.goalId) ?? [];
    bucket.push(row);
    grouped.set(row.goalId, bucket);
  }
  return grouped;}

async function goalWithContributions(userId: string, row: GoalRow): Promise<GoalDto> {
  const grouped = await contributionsByGoal(userId);
  return toDto(row, grouped.get(row.id) ?? []);
}

export async function listGoals(userId: string): Promise<GoalDto[]> {
  const [rows, grouped] = await Promise.all([
    prisma.savingsGoal.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    contributionsByGoal(userId),
  ]);
  return rows.map((row) => toDto(row, grouped.get(row.id) ?? []));
}

/** Null means "not yours or not there" - callers answer 404 either way. */
export async function getGoal(userId: string, id: string): Promise<GoalDto | null> {
  const row = await prisma.savingsGoal.findFirst({ where: { id, userId } });
  if (!row) return null;
  return goalWithContributions(userId, row);
}

export async function createGoal(userId: string, input: CreateGoalInput): Promise<GoalDto> {
  const monthly = input.monthly === undefined ? null : rupeesToPaise(input.monthly);
  const row = await prisma.savingsGoal.create({
    data: {
      userId,
      name: input.name,
      targetPaise: rupeesToPaise(input.target),
      monthlyContributionPaise: monthly,
      targetMonth: input.targetMonth ?? null,
    },
  });
  return toDto(row, []);
}

export async function updateGoal(
  userId: string,
  id: string,
  input: UpdateGoalInput,
): Promise<GoalDto | null> {
  const existing = await prisma.savingsGoal.findFirst({ where: { id, userId } });
  if (!existing) return null;

  const data: Prisma.SavingsGoalUpdateInput = {};
  if (input.name !== undefined) data.name = input.name;
  if (input.target !== undefined) data.targetPaise = rupeesToPaise(input.target);
  if (input.monthly !== undefined) data.monthlyContributionPaise = input.monthly === null ? null : rupeesToPaise(input.monthly);
  if (input.targetMonth !== undefined) data.targetMonth = input.targetMonth;

  if (Object.keys(data).length === 0) return goalWithContributions(userId, existing);
  const row = await prisma.savingsGoal.update({ where: { id: existing.id }, data });
  return goalWithContributions(userId, row);
}

/** Deleting a goal cascades to its contributions in the database. */
export async function deleteGoal(userId: string, id: string): Promise<boolean> {
  const { count } = await prisma.savingsGoal.deleteMany({ where: { id, userId } });
  return count === 1;
}

/** Records the money set aside and returns the goal as it now stands. */
export async function addContribution(
  userId: string,
  goalId: string,
  input: CreateContributionInput,
): Promise<GoalDto | null> {
  const goal = await prisma.savingsGoal.findFirst({ where: { id: goalId, userId } });
  if (!goal) return null;
  await prisma.savingsContribution.create({
    data: {
      userId,
      goalId,
      amountPaise: rupeesToPaise(input.amount),
      month: input.month ?? currentUtcMonth(),
    },
  });
  return goalWithContributions(userId, goal);
}

export async function deleteContribution(userId: string, id: string): Promise<boolean> {
  const { count } = await prisma.savingsContribution.deleteMany({ where: { id, userId } });
  return count === 1;
}

import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import {
  addContribution,
  createGoal,
  deleteContribution,
  deleteGoal,
  getGoal,
  listGoals,
  updateGoal,
} from "../src/services/goal.service.js";

function seedGoal(userId = "user-a", targetPaise = 100_000) {
  const id = `g-${db.savingsGoal.length + 1}`;
  db.savingsGoal.push({
    id,
    userId,
    name: "Emergency fund",
    targetPaise,
    monthlyContributionPaise: null,
    targetMonth: null,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  return id;
}

function seedContribution(goalId: string, amountPaise: number, month = "2026-12", userId = "user-a") {
  db.savingsContribution.push({
    id: `sc-${db.savingsContribution.length + 1}`,
    userId,
    goalId,
    amountPaise,
    month,
    createdAt: new Date(),
  });
}

beforeEach(resetDb);

describe("createGoal", () => {
  it("stores rupees as paise; a blank monthly plan stays null", async () => {
    const goal = await createGoal("user-a", { name: "Trip", target: 5000 });

    expect(goal.targetPaise).toBe(500_000);
    expect(goal.monthlyPaise).toBeNull();
    expect(goal.targetMonth).toBeNull();
    expect(goal.contributedPaise).toBe(0);
    expect(goal.progress).toBe(0);
    expect(goal.completed).toBe(false);
  });

  it("keeps an explicit monthly plan and deadline", async () => {
    const goal = await createGoal("user-a", {
      name: "Laptop",
      target: 80000,
      monthly: 6000,
      targetMonth: "2027-06",
    });

    expect(goal.monthlyPaise).toBe(600_000);
    expect(goal.targetMonth).toBe("2027-06");
  });
});

describe("listGoals and getGoal", () => {
  it("joins every contribution and computes progress and completion", async () => {
    const id = seedGoal("user-a", 100_000);
    seedContribution(id, 30_000, "2026-11");
    seedContribution(id, 70_000, "2026-12");

    const goals = await listGoals("user-a");
    expect(goals).toHaveLength(1);
    expect(goals[0]?.contributedPaise).toBe(100_000);
    expect(goals[0]?.remainingPaise).toBe(0);
    expect(goals[0]?.progress).toBe(1);
    expect(goals[0]?.completed).toBe(true);
    expect(goals[0]?.contributions).toHaveLength(2);

    const one = await getGoal("user-a", id);
    expect(one?.contributedPaise).toBe(100_000);
  });

  it("keeps one user's goals out of another's", async () => {
    seedGoal("user-b");

    expect(await listGoals("user-a")).toEqual([]);
    expect(await getGoal("user-a", "g-1")).toBeNull();
  });

  it("returns null for a goal that is not the caller's", async () => {
    const id = seedGoal("user-b");
    expect(await getGoal("user-a", id)).toBeNull();
    expect(await deleteGoal("user-a", id)).toBe(false);
  });
});

describe("updateGoal", () => {
  it("changes only what is sent and leaves the rest alone", async () => {
    const created = await createGoal("user-a", { name: "Trip", target: 5000, monthly: 400 });

    const updated = await updateGoal("user-a", created.id, { target: 6000 });

    expect(updated?.name).toBe("Trip");
    expect(updated?.targetPaise).toBe(600_000);
    expect(updated?.monthlyPaise).toBe(40_000);
  });

  it("clears the monthly plan when null is sent", async () => {
    const created = await createGoal("user-a", { name: "Trip", target: 5000, monthly: 400 });

    const updated = await updateGoal("user-a", created.id, { monthly: null });

    expect(updated?.monthlyPaise).toBeNull();
  });

  it("recomputes completion when the target shrinks below what is saved", async () => {
    const id = seedGoal("user-a", 200_000);
    seedContribution(id, 150_000);

    const updated = await updateGoal("user-a", id, { target: 1000 });

    expect(updated?.completed).toBe(true);
    expect(updated?.progress).toBe(1.5);
    expect(updated?.remainingPaise).toBe(-50_000);
  });

  it("returns not_found for someone else's goal", async () => {
    const id = seedGoal("user-b");
    expect(await updateGoal("user-a", id, { name: "Nope" })).toBeNull();
  });
});

describe("contributions", () => {
  it("adds money and returns the refreshed goal, completed at the target", async () => {
    const id = seedGoal("user-a", 100_000);

    const halfway = await addContribution("user-a", id, { amount: 500 });
    expect(halfway?.contributedPaise).toBe(50_000);
    expect(halfway?.completed).toBe(false);

    const done = await addContribution("user-a", id, { amount: 500 });
    expect(done?.contributedPaise).toBe(100_000);
    expect(done?.completed).toBe(true);
    expect(done?.progress).toBe(1);
  });

  it("defaults to the current month but honours the one sent", async () => {
    const id = seedGoal("user-a");

    await addContribution("user-a", id, { amount: 100, month: "2027-01" });

    expect(db.savingsContribution[0]?.month).toBe("2027-01");
  });

  it("returns null when the goal is not the caller's", async () => {
    const id = seedGoal("user-b");
    expect(await addContribution("user-a", id, { amount: 100 })).toBeNull();
  });

  it("deletes a contribution and drops the progress it added", async () => {
    const id = seedGoal("user-a", 100_000);
    seedContribution(id, 40_000);
    const contributionId = db.savingsContribution[0]?.id ?? "";

    expect(await deleteContribution("user-a", contributionId)).toBe(true);
    const after = await getGoal("user-a", id);
    expect(after?.contributedPaise).toBe(0);
    expect(after?.completed).toBe(false);
  });

  it("refuses to delete another user's contribution", async () => {
    const id = seedGoal("user-a");
    seedContribution(id, 40_000, "2026-12", "user-b");

    const contributionId = db.savingsContribution[0]?.id ?? "";
    expect(await deleteContribution("user-a", contributionId)).toBe(false);
    expect(db.savingsContribution).toHaveLength(1);
  });
});

describe("deleteGoal", () => {
  it("removes the goal the caller owns", async () => {
    const id = seedGoal("user-a");

    expect(await deleteGoal("user-a", id)).toBe(true);
    expect(db.savingsGoal).toHaveLength(0);
  });
});

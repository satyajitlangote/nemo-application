import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { resetDb } from "./helpers/mock-db.js";
import {
  createIncomeSource,
  deleteIncomeSource,
  listIncomeSources,
  updateIncomeSource,
} from "../src/services/income-source.service.js";

beforeEach(resetDb);

describe("createIncomeSource", () => {
  it("converts rupees to paise and reports the monthly equivalent", async () => {
    const created = await createIncomeSource("user-a", {
      name: "Salary",
      amount: 45000,
      frequency: "MONTHLY",
    });

    expect(created.amountPaise).toBe(4_500_000);
    expect(created.monthlyPaise).toBe(4_500_000);
    expect(created.isPrimary).toBe(false);
  });

  it("normalises weekly and yearly amounts to a month", async () => {
    const weekly = await createIncomeSource("user-a", {
      name: "Tuition",
      amount: 1000,
      frequency: "WEEKLY",
    });
    expect(weekly.monthlyPaise).toBe(Math.round((100000 * 52) / 12));

    const yearly = await createIncomeSource("user-a", {
      name: "Bonus",
      amount: 120000,
      frequency: "YEARLY",
    });
    expect(yearly.monthlyPaise).toBe(1_000_000);
  });

  it("demotes the previous primary when a new one claims the flag", async () => {
    const first = await createIncomeSource("user-a", {
      name: "Salary",
      amount: 1000,
      frequency: "MONTHLY",
      isPrimary: true,
    });
    const second = await createIncomeSource("user-a", {
      name: "Freelance",
      amount: 500,
      frequency: "MONTHLY",
      isPrimary: true,
    });

    const rows = await listIncomeSources("user-a");
    expect(rows.find((row) => row.id === first.id)?.isPrimary).toBe(false);
    expect(rows.find((row) => row.id === second.id)?.isPrimary).toBe(true);
  });
});

describe("listIncomeSources", () => {
  it("puts the primary first, then oldest first", async () => {
    await createIncomeSource("user-a", { name: "Freelance", amount: 200, frequency: "MONTHLY" });
    await createIncomeSource("user-a", { name: "Salary", amount: 100, frequency: "MONTHLY", isPrimary: true });
    await createIncomeSource("user-b", { name: "Theirs", amount: 1, frequency: "MONTHLY" });

    const rows = await listIncomeSources("user-a");
    expect(rows.map((row) => row.name)).toEqual(["Salary", "Freelance"]);
  });

  it("returns nothing across an account boundary", async () => {
    await createIncomeSource("user-a", { name: "Salary", amount: 100, frequency: "MONTHLY" });
    await expect(listIncomeSources("user-b")).resolves.toEqual([]);
  });
});

describe("updateIncomeSource", () => {
  it("applies only the fields the caller sent", async () => {
    const created = await createIncomeSource("user-a", {
      name: "Salary",
      amount: 1000,
      frequency: "MONTHLY",
    });

    const updated = await updateIncomeSource("user-a", created.id, { amount: 2500.5 });
    expect(updated?.name).toBe("Salary");
    expect(updated?.amountPaise).toBe(250050);
    expect(updated?.monthlyPaise).toBe(250050);
  });

  it("recomputes the monthly figure when the frequency changes", async () => {
    const created = await createIncomeSource("user-a", {
      name: "Stipend",
      amount: 1000,
      frequency: "MONTHLY",
    });

    const updated = await updateIncomeSource("user-a", created.id, { frequency: "YEARLY" });
    expect(updated?.monthlyPaise).toBe(Math.round(100000 / 12));
  });

  it("returns null for an id that is not the caller's", async () => {
    const created = await createIncomeSource("user-a", {
      name: "Salary",
      amount: 1000,
      frequency: "MONTHLY",
    });

    await expect(
      updateIncomeSource("user-b", created.id, { amount: 999 }),
    ).resolves.toBeNull();

    const rows = await listIncomeSources("user-a");
    expect(rows[0]?.amountPaise).toBe(100000);
  });
});

describe("deleteIncomeSource", () => {
  it("removes the caller's row only", async () => {
    const created = await createIncomeSource("user-a", {
      name: "Salary",
      amount: 1000,
      frequency: "MONTHLY",
    });

    await expect(deleteIncomeSource("user-b", created.id)).resolves.toBe(false);
    await expect(deleteIncomeSource("user-a", created.id)).resolves.toBe(true);
    await expect(listIncomeSources("user-a")).resolves.toEqual([]);
  });
});

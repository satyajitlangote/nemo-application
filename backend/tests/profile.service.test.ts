import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});

import { db, resetDb } from "./helpers/mock-db.js";
import { getFinancialProfile, updateFinancialProfile } from "../src/services/profile.service.js";

beforeEach(resetDb);

function seedProfile(): void {
  db.financialProfile.push({
    id: "fp-1",
    userId: "user-1",
    currency: "INR",
    monthlyIncomePaise: 5_000_000,
    monthlyExpensePaise: 3_000_000,
    incomeFrequency: "MONTHLY",
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

describe("getFinancialProfile", () => {
  it("answers with nulls and defaults when nothing is known yet", async () => {
    const profile = await getFinancialProfile("user-1");

    expect(profile).toEqual({
      currency: "INR",
      monthlyIncomePaise: null,
      monthlyExpensePaise: null,
      incomeFrequency: "MONTHLY",
    });
  });

  it("passes the stored row through untouched", async () => {
    seedProfile();

    const profile = await getFinancialProfile("user-1");
    expect(profile.monthlyIncomePaise).toBe(5_000_000);
    expect(profile.monthlyExpensePaise).toBe(3_000_000);
  });
});

describe("updateFinancialProfile", () => {
  it("converts rupees to whole paise", async () => {
    const profile = await updateFinancialProfile("user-1", { monthlyIncome: 1234.56 });

    expect(profile.monthlyIncomePaise).toBe(123456);
    expect(profile.monthlyExpensePaise).toBeNull();
  });

  it("keeps untouched fields exactly as they were", async () => {
    seedProfile();

    const profile = await updateFinancialProfile("user-1", { monthlyIncome: 6000 });

    expect(profile.monthlyIncomePaise).toBe(600_000);
    expect(profile.monthlyExpensePaise).toBe(3_000_000);
  });

  it("clears a field back to unknown when given an explicit null", async () => {
    seedProfile();

    const profile = await updateFinancialProfile("user-1", { monthlyExpense: null });

    expect(profile.monthlyExpensePaise).toBeNull();
    expect(profile.monthlyIncomePaise).toBe(5_000_000);
  });

  it("never creates a row from an all-blank form", async () => {
    const profile = await updateFinancialProfile("user-1", {
      monthlyIncome: null,
      monthlyExpense: null,
    });

    expect(db.financialProfile).toHaveLength(0);
    expect(profile.monthlyIncomePaise).toBeNull();
  });

  it("creates the row once something is actually known", async () => {
    const profile = await updateFinancialProfile("user-1", { incomeFrequency: "FORTNIGHTLY" });

    expect(db.financialProfile).toHaveLength(1);
    expect(profile.incomeFrequency).toBe("FORTNIGHTLY");
    expect(profile.monthlyIncomePaise).toBeNull();
  });
});

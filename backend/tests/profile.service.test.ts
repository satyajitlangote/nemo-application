import { beforeEach, describe, expect, it, vi } from "vitest";
import { getProfile, updateProfile } from "../src/services/profile.service.js";

type FinancialProfileRow = {
  currency: string;
  monthlyIncomePaise: number;
  monthlyExpensePaise: number;
  incomeFrequency: string;
};

type UserRow = {
  id: string;
  name: string;
  financialProfile: FinancialProfileRow | null;
};

// The in-memory stand-in for Postgres. Keyed by user id, exactly like the real
// table, so "which rows can this caller see" is the thing under test.
const db = vi.hoisted(() => ({ users: new Map<string, UserRow>() }));

vi.mock("../src/lib/prisma.js", () => {
  const user = {
    findUnique: async (args: {
      where: { id: string };
      include?: { financialProfile?: boolean };
      select?: { id?: boolean };
    }) => {
      const row = db.users.get(args.where.id);
      if (!row) return null;
      if (args.select?.id) return { id: row.id };
      return {
        id: row.id,
        name: row.name,
        ...(args.include?.financialProfile ? { financialProfile: row.financialProfile } : {}),
      };
    },

    update: async (args: { where: { id: string }; data: { name: string } }) => {
      const row = db.users.get(args.where.id);
      if (!row) throw new Error("Record not found");
      row.name = args.data.name;
      return { id: row.id, name: row.name };
    },
  };

  const financialProfile = {
    upsert: async (args: {
      where: { userId: string };
      create: Omit<FinancialProfileRow, "currency"> & { userId: string };
      update: Omit<FinancialProfileRow, "currency">;
    }) => {
      const row = db.users.get(args.where.userId);
      if (!row) throw new Error("Record not found");
      const source = row.financialProfile ? args.update : args.create;
      row.financialProfile = {
        currency: "INR",
        monthlyIncomePaise: source.monthlyIncomePaise,
        monthlyExpensePaise: source.monthlyExpensePaise,
        incomeFrequency: source.incomeFrequency,
      };
      return row.financialProfile;
    },
  };

  const store = { user, financialProfile };

  return {
    prisma: {
      ...store,
      $transaction: async (fn: (tx: typeof store) => Promise<unknown>) => fn(store),
    },
  };
});

function seedAsha() {
  db.users.set("user-a", {
    id: "user-a",
    name: "Asha",
    financialProfile: {
      currency: "INR",
      monthlyIncomePaise: 100_000,
      monthlyExpensePaise: 60_000,
      incomeFrequency: "MONTHLY",
    },
  });
}

function seedBrooks() {
  db.users.set("user-b", {
    id: "user-b",
    name: "Brooks",
    financialProfile: {
      currency: "INR",
      monthlyIncomePaise: 999_000,
      monthlyExpensePaise: 900_000,
      incomeFrequency: "YEARLY",
    },
  });
}

beforeEach(() => {
  db.users.clear();
  seedAsha();
  seedBrooks();
});

describe("getProfile", () => {
  it("returns the profile that belongs to the given user id", async () => {
    const profile = await getProfile("user-a");

    expect(profile).toEqual({
      name: "Asha",
      currency: "INR",
      monthlyIncomePaise: 100_000,
      monthlyExpensePaise: 60_000,
      incomeFrequency: "MONTHLY",
    });
  });

  it("never leaks one user's figures to another", async () => {
    const asha = await getProfile("user-a");
    const brooks = await getProfile("user-b");

    expect(asha?.name).not.toBe(brooks?.name);
    expect(asha?.monthlyIncomePaise).toBe(100_000);
    expect(brooks?.monthlyIncomePaise).toBe(999_000);
    expect(asha?.monthlyIncomePaise).not.toBe(brooks?.monthlyIncomePaise);
  });

  it("reports an unknown account instead of returning anyone else's data", async () => {
    await expect(getProfile("user-c")).rejects.toMatchObject({ status: 404 });
  });

  it("returns null when setup has not been finished", async () => {
    db.users.set("user-c", { id: "user-c", name: "Chetan", financialProfile: null });

    await expect(getProfile("user-c")).resolves.toBeNull();
  });
});

describe("updateProfile", () => {
  const input = {
    name: "Asha Rao",
    monthlyIncome: 500,
    monthlyExpense: 320.5,
    incomeFrequency: "FORTNIGHTLY",
  } as const;

  it("writes only to the user the token identified", async () => {
    await updateProfile("user-a", input);

    const asha = await getProfile("user-a");
    const brooks = await getProfile("user-b");

    expect(asha?.name).toBe("Asha Rao");
    expect(brooks?.name).toBe("Brooks");
    expect(brooks?.monthlyIncomePaise).toBe(999_000);
  });

  it("converts rupees to paise through the money service", async () => {
    const profile = await updateProfile("user-a", input);

    expect(profile.monthlyIncomePaise).toBe(50_000);
    expect(profile.monthlyExpensePaise).toBe(32_050);
    expect(profile.incomeFrequency).toBe("FORTNIGHTLY");
  });

  it("creates a profile on first save and updates it on the second", async () => {
    db.users.set("user-c", { id: "user-c", name: "Chetan", financialProfile: null });

    await updateProfile("user-c", input);
    await updateProfile("user-c", { ...input, monthlyIncome: 700 });

    const profile = await getProfile("user-c");
    expect(profile?.monthlyIncomePaise).toBe(70_000);
  });

  it("fails for an account that no longer exists", async () => {
    await expect(updateProfile("user-gone", input)).rejects.toMatchObject({ status: 404 });
  });
});

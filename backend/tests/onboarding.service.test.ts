import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  completeOnboarding,
  getOnboarding,
  saveSection,
} from "../src/services/onboarding.service.js";

type OnboardingRow = {
  answers: Record<string, unknown>;
  completedSections: string[];
  completedAt: Date | null;
};

type ProfileRow = {
  monthlyIncomePaise: number | null;
  monthlyExpensePaise: number | null;
  incomeFrequency: string;
};

// In-memory stand-ins keyed by user id, exactly like the real tables, so
// "which rows can this caller see" is the thing under test.
const db = vi.hoisted(() => ({
  users: new Map<string, { id: string; name: string }>(),
  onboarding: new Map<string, OnboardingRow>(),
  profiles: new Map<string, ProfileRow>(),
}));

vi.mock("../src/lib/prisma.js", () => {
  const onboarding = {
    findUnique: async (args: { where: { userId: string } }) => {
      const row = db.onboarding.get(args.where.userId);
      if (!row) return null;
      return { id: `ob-${args.where.userId}`, userId: args.where.userId, ...row };
    },
    upsert: async (args: { where: { userId: string } }) => {
      const userId = args.where.userId;
      if (!db.onboarding.has(userId)) {
        db.onboarding.set(userId, { answers: {}, completedSections: [], completedAt: null });
      }
      const row = db.onboarding.get(userId)!;
      return { id: `ob-${userId}`, userId, ...row };
    },
    update: async (args: { where: { userId: string }; data: Partial<OnboardingRow> }) => {
      const row = db.onboarding.get(args.where.userId);
      if (!row) throw new Error("Record not found");
      Object.assign(row, args.data);
      return { id: `ob-${args.where.userId}`, userId: args.where.userId, ...row };
    },
  };

  const user = {
    update: async (args: { where: { id: string }; data: { name: string } }) => {
      const row = db.users.get(args.where.id);
      if (!row) throw new Error("Record not found");
      row.name = args.data.name;
      return row;
    },
  };

  const financialProfile = {
    findUnique: async (args: { where: { userId: string } }) => {
      const row = db.profiles.get(args.where.userId);
      if (!row) return null;
      return { id: `fp-${args.where.userId}`, userId: args.where.userId, ...row };
    },
    upsert: async (args: {
      where: { userId: string };
      create: ProfileRow;
      update: { monthlyIncomePaise: number | null; monthlyExpensePaise: number | null; incomeFrequency?: string };
    }) => {
      const existing = db.profiles.get(args.where.userId);
      const source = existing ? args.update : args.create;
      const row: ProfileRow = {
        monthlyIncomePaise: source.monthlyIncomePaise,
        monthlyExpensePaise: source.monthlyExpensePaise,
        incomeFrequency:
          args.update.incomeFrequency ?? existing?.incomeFrequency ?? args.create.incomeFrequency,
      };
      db.profiles.set(args.where.userId, row);
      return { id: `fp-${args.where.userId}`, userId: args.where.userId, ...row };
    },
  };

  const store = { onboarding, user, financialProfile };
  return { prisma: { ...store, $transaction: async (fn: (tx: typeof store) => Promise<unknown>) => fn(store) } };
});

const ALL_EXPENSES = {
  housing: 15000,
  groceries: 6000,
  transportation: 2500,
  utilities: 1800,
  shopping: 2000,
  entertainment: 1200,
  subscriptions: 900,
  healthcare: 700,
  other: 500,
} as const;

beforeEach(() => {
  db.users.clear();
  db.onboarding.clear();
  db.profiles.clear();
  db.users.set("user-a", { id: "user-a", name: "Asha" });
  db.users.set("user-b", { id: "user-b", name: "Brooks" });
});

describe("getOnboarding", () => {
  it("returns empty defaults before anything was saved", async () => {
    await expect(getOnboarding("user-a")).resolves.toEqual({
      answers: {},
      completedSections: [],
      completedAt: null,
    });
  });
});

describe("saveSection", () => {
  it("stores a personal section and syncs a non-blank name to the account", async () => {
    await saveSection(
      "user-a",
      "personal",
      { name: "Asha Rao", ageRange: "AGE_25_34", employmentStatus: "EMPLOYED", occupation: "Designer" },
      true,
    );

    const state = await getOnboarding("user-a");
    expect(state.answers.personal?.name).toBe("Asha Rao");
    expect(state.completedSections).toEqual(["personal"]);
    expect(db.users.get("user-a")?.name).toBe("Asha Rao");
  });

  it("keeps a blank name as unknown and never overwrites the account name", async () => {
    await saveSection("user-a", "personal", {
      name: null,
      ageRange: null,
      employmentStatus: null,
      occupation: null,
    });

    const state = await getOnboarding("user-a");
    expect(state.answers.personal?.name).toBeNull();
    expect(db.users.get("user-a")?.name).toBe("Asha");
  });

  it("converts income rupees to paise and keeps blanks as null, not zero", async () => {
    await saveSection("user-a", "income", {
      amount: 320.5,
      period: "MONTHLY",
      primarySource: "SALARY",
      additionalSources: ["FREELANCE"],
      payFrequency: "FORTNIGHTLY",
    });

    const withAmount = await getOnboarding("user-a");
    expect(withAmount.answers.income?.amountPaise).toBe(32050);

    await saveSection("user-a", "income", {
      amount: null,
      period: null,
      primarySource: null,
      additionalSources: [],
      payFrequency: null,
    });

    const withBlank = await getOnboarding("user-a");
    expect(withBlank.answers.income?.amountPaise).toBeNull();
  });

  it("keeps an explicit zero as zero", async () => {
    await saveSection("user-a", "financial", {
      currentSavings: 0,
      existingDebt: null,
      monthlyRepayment: null,
      otherCommitments: null,
    });

    const state = await getOnboarding("user-a");
    expect(state.answers.financial?.currentSavingsPaise).toBe(0);
    expect(state.answers.financial?.existingDebtPaise).toBeNull();
  });

  it("autosaves one section without touching the others", async () => {
    await saveSection("user-a", "income", {
      amount: 500,
      period: "MONTHLY",
      primarySource: "SALARY",
      additionalSources: [],
      payFrequency: "MONTHLY",
    });
    await saveSection("user-a", "expenses", ALL_EXPENSES);

    const state = await getOnboarding("user-a");
    expect(state.answers.income?.amountPaise).toBe(50000);
    expect(state.answers.expenses?.housingPaise).toBe(1500000);
  });

  it("adds, removes and preserves completion status as instructed", async () => {
    await saveSection("user-a", "personal", { name: null, ageRange: null, employmentStatus: null, occupation: null }, true);
    let state = await getOnboarding("user-a");
    expect(state.completedSections).toEqual(["personal"]);

    await saveSection("user-a", "personal", { name: null, ageRange: null, employmentStatus: null, occupation: null }, undefined);
    state = await getOnboarding("user-a");
    expect(state.completedSections).toEqual(["personal"]);

    await saveSection("user-a", "personal", { name: null, ageRange: null, employmentStatus: null, occupation: null }, false);
    state = await getOnboarding("user-a");
    expect(state.completedSections).toEqual([]);
  });

  it("never lets one user's answers reach another", async () => {
    await saveSection("user-a", "income", {
      amount: 999,
      period: "MONTHLY",
      primarySource: "BUSINESS",
      additionalSources: [],
      payFrequency: "MONTHLY",
    });

    const mine = await getOnboarding("user-a");
    const theirs = await getOnboarding("user-b");

    expect(mine.answers.income?.amountPaise).toBe(99900);
    expect(theirs.answers).toEqual({});
  });
});

describe("estimate sync", () => {
  it("writes a monthly income estimate from an annual figure", async () => {
    await saveSection("user-a", "income", {
      amount: 120000,
      period: "ANNUAL",
      primarySource: "SALARY",
      additionalSources: [],
      payFrequency: "MONTHLY",
    });

    expect(db.profiles.get("user-a")?.monthlyIncomePaise).toBe(1_000_000);
  });

  it("totals expenses only when every category is known", async () => {
    await saveSection("user-a", "expenses", ALL_EXPENSES);
    expect(db.profiles.get("user-a")?.monthlyExpensePaise).toBe(3060000);

    await saveSection("user-a", "expenses", { ...ALL_EXPENSES, groceries: null });
    expect(db.profiles.get("user-a")?.monthlyExpensePaise).toBeNull();
  });

  it("creates no estimate row when nothing is known yet", async () => {
    await completeOnboarding("user-a");

    expect(db.profiles.has("user-a")).toBe(false);
    const state = await getOnboarding("user-a");
    expect(state.completedAt).not.toBeNull();
  });

  it("marks completion once and keeps the original timestamp", async () => {
    const first = await completeOnboarding("user-a");
    const second = await completeOnboarding("user-a");

    expect(second.completedAt).toBe(first.completedAt);
  });
});

import { describe, expect, it } from "vitest";
import {
  budgetHealth,
  buildMonthSummary,
  goalHealth,
  rupeesToPaise,
  sumPaise,
  toMonthlyPaise,
} from "../src/services/money.service.js";

describe("rupeesToPaise", () => {
  it("multiplies by 100 and rounds to whole paise", () => {
    expect(rupeesToPaise(10)).toBe(1000);
    expect(rupeesToPaise(0.5)).toBe(50);
    expect(rupeesToPaise(10.005)).toBe(1001);
  });
});

describe("toMonthlyPaise", () => {
  it("keeps a monthly amount as it is", () => {
    expect(toMonthlyPaise(500_00, "MONTHLY")).toBe(500_00);
  });

  it("multiplies weekly by 52/12", () => {
    expect(toMonthlyPaise(1_000_00, "WEEKLY")).toBe(4_333_33);
  });

  it("multiplies fortnightly by 26/12", () => {
    expect(toMonthlyPaise(2_000_00, "FORTNIGHTLY")).toBe(4_333_33);
  });

  it("divides yearly by 12", () => {
    expect(toMonthlyPaise(12_000_00, "YEARLY")).toBe(1_000_00);
  });
});

describe("sumPaise", () => {
  it("adds every amount", () => {
    expect(sumPaise([100, 250, 50])).toBe(400);
    expect(sumPaise([])).toBe(0);
  });
});

describe("budgetHealth", () => {
  it("stays OK below 80%", () => {
    expect(budgetHealth(100_00, 79_99)).toEqual({ progress: 0.7999, status: "OK" });
  });

  it("warns from 80% up to, but not including, 100%", () => {
    expect(budgetHealth(100_00, 80_00)).toEqual({ progress: 0.8, status: "WARNING" });
    expect(budgetHealth(100_00, 99_99).status).toBe("WARNING");
  });

  it("is over at 100% and beyond", () => {
    expect(budgetHealth(100_00, 100_00)).toEqual({ progress: 1, status: "OVER" });
    expect(budgetHealth(100_00, 150_00)).toEqual({ progress: 1.5, status: "OVER" });
  });

  it("has no ratio for a zero limit; spending anyway is over", () => {
    expect(budgetHealth(0, 0)).toEqual({ progress: null, status: "OK" });
    expect(budgetHealth(0, 1)).toEqual({ progress: null, status: "OVER" });
  });
});

describe("goalHealth", () => {
  it("reports progress below the target and completed at it", () => {
    expect(goalHealth(100_00, 50_00)).toEqual({ progress: 0.5, completed: false });
    // Integer paise decide completion: one rupee short is not done.
    expect(goalHealth(100_00, 99_99).completed).toBe(false);
    expect(goalHealth(100_00, 100_00)).toEqual({ progress: 1, completed: true });
    expect(goalHealth(100_00, 150_00)).toEqual({ progress: 1.5, completed: true });
  });

  it("never divides by a target of zero", () => {
    expect(goalHealth(0, 0)).toEqual({ progress: 0, completed: false });
  });
});

describe("buildMonthSummary", () => {
  const base = {
    confirmedIncomePaise: 0,
    confirmedExpensePaise: 0,
    goalContributionPaise: 0,
    onboardingIncomePaise: null as number | null,
    onboardingExpensePaise: null as number | null,
  };

  it("uses confirmed totals when they exist", () => {
    const summary = buildMonthSummary({
      ...base,
      confirmedIncomePaise: 100_000,
      confirmedExpensePaise: 60_000,
      onboardingIncomePaise: 90_000,
      onboardingExpensePaise: 50_000,
    });

    expect(summary.incomePaise).toBe(100_000);
    expect(summary.expensePaise).toBe(60_000);
    expect(summary.incomeIsEstimate).toBe(false);
    expect(summary.expenseIsEstimate).toBe(false);
  });

  it("falls back to the onboarding figure and labels it an estimate", () => {
    const summary = buildMonthSummary({
      ...base,
      onboardingIncomePaise: 90_000,
      onboardingExpensePaise: 50_000,
    });

    expect(summary.incomePaise).toBe(90_000);
    expect(summary.incomeIsEstimate).toBe(true);
    expect(summary.expensePaise).toBe(50_000);
    expect(summary.expenseIsEstimate).toBe(true);
    expect(summary.availableBalancePaise).toBe(40_000);
    expect(summary.availableBalanceIsEstimate).toBe(true);
  });

  it("never adds the estimate on top of actual totals", () => {
    const summary = buildMonthSummary({
      ...base,
      confirmedIncomePaise: 100_000,
      onboardingIncomePaise: 90_000,
    });

    expect(summary.incomePaise).toBe(100_000);
  });

  it("subtracts goal contributions from the available balance", () => {
    const summary = buildMonthSummary({
      ...base,
      confirmedIncomePaise: 100_000,
      confirmedExpensePaise: 60_000,
      goalContributionPaise: 10_000,
    });

    expect(summary.availableBalancePaise).toBe(30_000);
    expect(summary.availableBalanceIsEstimate).toBe(false);
  });

  it("labels the balance as an estimate when only one side is missing", () => {
    const summary = buildMonthSummary({
      ...base,
      confirmedIncomePaise: 100_000,
      onboardingExpensePaise: 40_000,
    });

    expect(summary.availableBalanceIsEstimate).toBe(true);
    expect(summary.availableBalancePaise).toBe(60_000);
  });

  it("returns zeros when there is nothing to count", () => {
    const summary = buildMonthSummary(base);

    expect(summary.incomePaise).toBe(0);
    expect(summary.expensePaise).toBe(0);
    expect(summary.incomeIsEstimate).toBe(false);
    expect(summary.availableBalancePaise).toBe(0);
  });
});

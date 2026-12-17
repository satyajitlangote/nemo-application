import { describe, expect, it } from "vitest";
import {
  confirmRequestSchema,
  geminiRowSchema,
  statementRowSchema,
  summaryRequestSchema,
} from "../src/validation/statement.schema.js";

const geminiBase = {
  date: "2026-12-01",
  description: "UPI-RELIANCE FRESH",
  amount: 1250.5,
  type: "DEBIT",
  category: "Groceries",
};

const expenseRow = {
  date: "2026-12-01",
  description: "Rent",
  amount: 12500,
  type: "EXPENSE",
  category: "Housing",
};

const incomeRow = {
  date: "2026-12-05",
  description: "Salary",
  amount: 55000,
  type: "INCOME",
  category: "Salary",
};

describe("geminiRowSchema", () => {
  it("coerces a formatted rupee string into a plain number", () => {
    const parsed = geminiRowSchema.safeParse({ ...geminiBase, amount: "1,250.50" });
    expect(parsed.success && parsed.data.amount).toBe(1250.5);
  });

  it("reads a missing or null category as blank, never as an error", () => {
    const { date, description, amount, type } = geminiBase;
    expect(geminiRowSchema.safeParse({ date, description, amount, type })).toEqual({
      success: true,
      data: { ...geminiBase, category: "" },
    });
    const parsed = geminiRowSchema.safeParse({ ...geminiBase, category: null });
    expect(parsed.success && parsed.data.category).toBe("");
  });

  it("rejects an amount that is not a number, so no figure is invented", () => {
    expect(geminiRowSchema.safeParse({ ...geminiBase, amount: "abc" }).success).toBe(false);
    expect(geminiRowSchema.safeParse({ ...geminiBase, amount: null }).success).toBe(false);
  });
});

describe("statementRowSchema", () => {
  it("accepts a clean expense and a clean income row", () => {
    expect(statementRowSchema.safeParse(expenseRow).success).toBe(true);
    expect(statementRowSchema.safeParse(incomeRow).success).toBe(true);
  });

  it("rejects a category that does not fit the direction", () => {
    expect(statementRowSchema.safeParse({ ...expenseRow, category: "Salary" }).success).toBe(false);
    expect(statementRowSchema.safeParse({ ...incomeRow, category: "Housing" }).success).toBe(false);
  });

  it("rejects zero money, impossible dates and over-long descriptions", () => {
    expect(statementRowSchema.safeParse({ ...expenseRow, amount: 0 }).success).toBe(false);
    expect(statementRowSchema.safeParse({ ...expenseRow, date: "2026-02-30" }).success).toBe(false);
    const long = "x".repeat(121);
    expect(statementRowSchema.safeParse({ ...expenseRow, description: long }).success).toBe(false);
  });
});

describe("request schemas", () => {
  it("requires at least one row to confirm, but allows an empty summary", () => {
    expect(confirmRequestSchema.safeParse({ rows: [] }).success).toBe(false);
    expect(summaryRequestSchema.safeParse({ rows: [] }).success).toBe(true);
  });

  it("refuses a statement with more than 500 rows", () => {
    const tooMany = Array.from({ length: 501 }, () => expenseRow);
    expect(summaryRequestSchema.safeParse({ rows: tooMany }).success).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import type { GeminiRow } from "../src/validation/statement.schema.js";
import { normalizeGeminiRow, normalizeGeminiRows } from "../src/services/statement-rows.service.js";

function row(overrides: Partial<GeminiRow> = {}): GeminiRow {
  return {
    date: "2026-12-01",
    description: "UPI-RELIANCE FRESH",
    amount: 1250.5,
    type: "DEBIT",
    category: "Groceries",
    ...overrides,
  };
}

describe("normalizeGeminiRow", () => {
  it("keeps an ISO date and converts rupees to whole paise", () => {
    expect(normalizeGeminiRow(row())).toEqual({
      date: "2026-12-01",
      description: "UPI-RELIANCE FRESH",
      amountPaise: 125050,
      type: "EXPENSE",
      category: "Groceries",
    });
  });

  it("reads day-first dates and retries month-first when day-first is impossible", () => {
    expect(normalizeGeminiRow(row({ date: "05/01/2026" }))?.date).toBe("2026-01-05");
    expect(normalizeGeminiRow(row({ date: "12/25/2026" }))?.date).toBe("2026-12-25");
    expect(normalizeGeminiRow(row({ date: "2026-12-01T10:30:00" }))?.date).toBe("2026-12-01");
  });

  it("drops a row whose date is not a real date", () => {
    expect(normalizeGeminiRow(row({ date: "yesterday" }))).toBeNull();
    expect(normalizeGeminiRow(row({ date: "32/13/2026" }))).toBeNull();
  });

  it("maps directions onto the two transaction types, or drops the row", () => {
    expect(normalizeGeminiRow(row({ type: "credit " }))?.type).toBe("INCOME");
    expect(normalizeGeminiRow(row({ type: "DR" }))?.type).toBe("EXPENSE");
    expect(normalizeGeminiRow(row({ type: "maybe" }))).toBeNull();
  });

  it("falls back to Other for a category outside the fixed list", () => {
    expect(normalizeGeminiRow(row({ category: "Food" }))?.category).toBe("Other");
    expect(normalizeGeminiRow(row({ category: "groceries" }))?.category).toBe("Groceries");
    expect(normalizeGeminiRow(row({ type: "CREDIT", category: "Salary" }))?.category).toBe(
      "Salary",
    );
    expect(normalizeGeminiRow(row({ type: "CREDIT", category: "Groceries" }))?.category).toBe(
      "Other",
    );
  });

  it("takes the magnitude of a negative amount and drops zero money", () => {
    expect(normalizeGeminiRow(row({ amount: -400 }))?.amountPaise).toBe(40000);
    expect(normalizeGeminiRow(row({ amount: 0 }))).toBeNull();
  });

  it("trims and caps the description at 120 characters", () => {
    const long = `  ${"x".repeat(200)}  `;
    expect(normalizeGeminiRow(row({ description: long }))?.description).toHaveLength(120);
    expect(normalizeGeminiRow(row({ description: "  rent  " }))?.description).toBe("rent");
  });
});

describe("normalizeGeminiRows", () => {
  it("keeps the usable rows and counts the dropped ones", () => {
    const result = normalizeGeminiRows([row(), row({ date: "bad" }), row({ amount: 0 })]);
    expect(result.rows).toHaveLength(1);
    expect(result.droppedCount).toBe(2);
  });
});

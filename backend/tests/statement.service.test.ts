import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/prisma.js", async () => {
  const { prisma } = await import("./helpers/mock-db.js");
  return { prisma };
});
vi.mock("../src/services/gemini.service.js", () => ({
  extractStatementRows: vi.fn(),
}));

import { STATEMENT_MESSAGES } from "../src/lib/statement-error.js";
import { extractStatementRows } from "../src/services/gemini.service.js";
import { inspectStatement, parseStatement } from "../src/services/statement.service.js";
import { createTransaction } from "../src/services/transaction.service.js";
import { resetDb } from "./helpers/mock-db.js";
import {
  buildCorruptPdf,
  buildEmptyPdf,
  buildProsePdf,
  buildStatementPdf,
  nonPdfBuffer,
} from "./helpers/pdf-fixtures.js";

const firstRow = {
  date: "01/12/2026",
  description: "UPI-RELIANCE FRESH",
  amount: 1250.5,
  type: "DEBIT",
  category: "Groceries",
};

const geminiRows = [
  firstRow,
  {
    date: "05/12/2026",
    description: "SALARY CREDIT",
    amount: 55000,
    type: "CREDIT",
    category: "Salary",
  },
  { date: "12/12/2026", description: "ATM WITHDRAWAL", amount: 5000, type: "DEBIT", category: "" },
];

function answerWith(rows: typeof geminiRows, droppedCount = 0) {
  return { rows, droppedCount };
}

beforeEach(() => {
  resetDb();
  vi.mocked(extractStatementRows).mockReset();
  vi.mocked(extractStatementRows).mockResolvedValue(answerWith(geminiRows));
});

describe("inspectStatement", () => {
  it("returns the page count for the preview card", async () => {
    await expect(inspectStatement(buildStatementPdf())).resolves.toEqual({ pageCount: 1 });
  });
});

describe("parseStatement", () => {
  it("turns a statement PDF into reviewed rows with ids", async () => {
    const result = await parseStatement("user-a", buildStatementPdf());

    expect(result.rows).toHaveLength(3);
    expect(result.rows[0]).toEqual({
      id: "row-1",
      date: "2026-12-01",
      description: "UPI-RELIANCE FRESH",
      amountPaise: 125050,
      type: "EXPENSE",
      category: "Groceries",
      likelyDuplicate: false,
    });
    expect(result.droppedCount).toBe(0);
  });

  it("flags rows that match something the user already saved", async () => {
    await createTransaction("user-a", {
      amount: 1250.5,
      category: "Groceries",
      date: "2026-12-01",
      description: "earlier import",
    });

    const result = await parseStatement("user-a", buildStatementPdf());
    expect(result.rows.map((row) => row.likelyDuplicate)).toEqual([true, false, false]);
  });

  it("never flags against another user's transactions", async () => {
    await createTransaction("user-b", {
      amount: 1250.5,
      category: "Groceries",
      date: "2026-12-01",
    });

    const result = await parseStatement("user-a", buildStatementPdf());
    expect(result.rows.some((row) => row.likelyDuplicate)).toBe(false);
  });

  it("counts Gemini's dropped rows together with unnormalisable ones", async () => {
    vi.mocked(extractStatementRows).mockResolvedValue(
      answerWith([firstRow, { ...firstRow, date: "junk" }], 2),
    );

    const result = await parseStatement("user-a", buildStatementPdf());
    expect(result.rows).toHaveLength(1);
    expect(result.droppedCount).toBe(3);
  });

  it("fails with the scanned message before Gemini is called", async () => {
    await expect(parseStatement("user-a", buildEmptyPdf())).rejects.toThrow(
      STATEMENT_MESSAGES.scanned,
    );
    expect(extractStatementRows).not.toHaveBeenCalled();
  });

  it("fails with the non-statement message for a terms PDF", async () => {
    await expect(parseStatement("user-a", buildProsePdf())).rejects.toThrow(
      STATEMENT_MESSAGES.notAStatement,
    );
    expect(extractStatementRows).not.toHaveBeenCalled();
  });

  it("fails with the no-transactions message when Gemini finds nothing", async () => {
    vi.mocked(extractStatementRows).mockResolvedValue({ rows: [], droppedCount: 0 });
    await expect(parseStatement("user-a", buildStatementPdf())).rejects.toThrow(
      STATEMENT_MESSAGES.noTransactions,
    );
  });

  it("fails with the unreadable message when every row is unusable", async () => {
    vi.mocked(extractStatementRows).mockResolvedValue({
      rows: [{ date: "junk", description: "", amount: 1, type: "DEBIT", category: "" }],
      droppedCount: 0,
    });
    await expect(parseStatement("user-a", buildStatementPdf())).rejects.toThrow(
      STATEMENT_MESSAGES.unreadableRows,
    );
  });

  it("rejects corrupt and non-PDF files with their own messages", async () => {
    await expect(parseStatement("user-a", buildCorruptPdf())).rejects.toThrow(
      STATEMENT_MESSAGES.corrupt,
    );
    await expect(parseStatement("user-a", nonPdfBuffer())).rejects.toThrow(
      STATEMENT_MESSAGES.notAPdf,
    );
  });
});

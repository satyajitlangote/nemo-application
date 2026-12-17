import { describe, expect, it } from "vitest";
import { STATEMENT_MESSAGES } from "../src/lib/statement-error.js";
import {
  extractPdfText,
  inspectPdf,
  looksLikeStatement,
  toStatementError,
} from "../src/services/pdf.service.js";
import {
  buildCorruptPdf,
  buildEmptyPdf,
  buildPasswordPdf,
  buildProsePdf,
  buildStatementPdf,
  nonPdfBuffer,
} from "./helpers/pdf-fixtures.js";

describe("inspectPdf", () => {
  it("reads the page count of a statement PDF", async () => {
    await expect(inspectPdf(buildStatementPdf())).resolves.toEqual({ pageCount: 1 });
  });

  it("rejects a file that is not a PDF at all", async () => {
    await expect(inspectPdf(nonPdfBuffer())).rejects.toThrow(STATEMENT_MESSAGES.notAPdf);
  });

  it("rejects a corrupt PDF with the damage message", async () => {
    await expect(inspectPdf(buildCorruptPdf())).rejects.toThrow(STATEMENT_MESSAGES.corrupt);
  });
});

describe("extractPdfText", () => {
  it("returns the selectable text of a statement", async () => {
    const text = await extractPdfText(buildStatementPdf());
    expect(text).toContain("STATEMENT OF ACCOUNT");
    expect(text).toContain("1250.50");
  });

  it("returns an empty string for a scan with no text layer", async () => {
    await expect(extractPdfText(buildEmptyPdf())).resolves.toBe("");
  });

  it("refuses a password-protected PDF with the unlock message", async () => {
    await expect(extractPdfText(buildPasswordPdf())).rejects.toThrow(
      STATEMENT_MESSAGES.passwordProtected,
    );
  });
});

describe("toStatementError", () => {
  it("maps a pdf.js password failure onto the unlock message", () => {
    const error = new Error("No password given");
    error.name = "PasswordException";
    expect(toStatementError(error).message).toBe(STATEMENT_MESSAGES.passwordProtected);
  });

  it("maps anything else onto the damage message", () => {
    expect(toStatementError(new Error("Invalid PDF structure")).message).toBe(
      STATEMENT_MESSAGES.corrupt,
    );
  });
});

describe("looksLikeStatement", () => {
  it("accepts dated money movements", () => {
    expect(
      looksLikeStatement("01/12/2026 UPI SHOP 1250.50 45750.00 05/12/2026 SALARY 55000.00"),
    ).toBe(true);
  });

  it("rejects prose with no dates and no amounts", async () => {
    expect(looksLikeStatement("General terms and conditions of the agreement")).toBe(false);
    expect(looksLikeStatement(await extractPdfText(buildProsePdf()))).toBe(false);
  });

  it("needs dates and amounts together, not just one of them", () => {
    expect(looksLikeStatement("01/12/2026 05/12/2026 meeting notes tomorrow")).toBe(false);
    expect(looksLikeStatement("1250.50 45750.00 total balance carried forward")).toBe(false);
  });
});

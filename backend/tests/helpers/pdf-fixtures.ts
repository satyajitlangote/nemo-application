// Hand-built minimal PDFs with exact xref offsets, so pdf.js accepts them
// without binary fixture files in the repo. ASCII only, so string length
// equals byte length and the offsets stay correct.

const CATALOG = "<< /Type /Catalog /Pages 2 0 R >>";
const PAGES = "<< /Type /Pages /Kids [3 0 R] /Count 1 >>";
const PAGE =
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] " +
  "/Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>";
const FONT = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";
const ENCRYPT =
  "<< /Filter /Standard /V 1 /R 2 " +
  "/O <00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff> " +
  "/U <ffeeddccbbaa99887766554433221100ffeeddccbbaa99887766554433221100> /P -4 >>";
const FILE_ID = "<0123456789abcdef0123456789abcdef>";

function contentStream(lines: string[]): string {
  if (lines.length === 0) return "";
  // A trailing space inside each string keeps words apart however pdf.js
  // chooses to join the extracted items.
  const shown = lines.map((line) => `(${line} ) Tj T*`).join(" ");
  return `BT /F1 12 Tf 14 TL 72 720 Td ${shown} ET`;
}

function contentObject(lines: string[]): string {
  const stream = contentStream(lines);
  return `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
}

function assemblePdf(objects: string[], trailerExtras: string): Buffer {
  let body = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((object, index) => {
    offsets.push(body.length);
    body += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const entries = offsets
    .map((offset) => `${String(offset).padStart(10, "0")} 00000 n `)
    .join("\n");
  const xrefOffset = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${entries}\n`;
  body += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R${trailerExtras} >>\n`;
  body += `startxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(body, "latin1");
}

const STATEMENT_LINES = [
  "STATEMENT OF ACCOUNT - HDFC BANK LIMITED",
  "Account XXXX1234 Period 01/11/2026 to 30/11/2026",
  "Date Description Debit Credit Balance",
  "01/12/2026 UPI-RELIANCE FRESH 1250.50 45750.00",
  "05/12/2026 SALARY CREDIT Rs. 55000.00 100750.00",
  "12/12/2026 ATM WITHDRAWAL 5000.00 95750.00",
];

/** Dated money movements: passes the statement heuristic. */
export function buildStatementPdf(): Buffer {
  return assemblePdf([CATALOG, PAGES, PAGE, FONT, contentObject(STATEMENT_LINES)], "");
}

/** A page with no text at all, like a scan without an OCR layer. */
export function buildEmptyPdf(): Buffer {
  return assemblePdf([CATALOG, PAGES, PAGE, FONT, contentObject([])], "");
}

/** Real text but no dates and no amounts, like a terms-of-service PDF. */
export function buildProsePdf(): Buffer {
  const lines = ["General terms and conditions", "of the agreement between parties"];
  return assemblePdf([CATALOG, PAGES, PAGE, FONT, contentObject(lines)], "");
}

/** A locked file: pdf.js must ask for a password before it opens. */
export function buildPasswordPdf(): Buffer {
  const objects = [CATALOG, PAGES, PAGE, FONT, contentObject(STATEMENT_LINES), ENCRYPT];
  return assemblePdf(objects, ` /Encrypt 6 0 R /ID [${FILE_ID} ${FILE_ID}]`);
}

/** Header without a single object: pdf.js cannot rebuild the structure. */
export function buildCorruptPdf(): Buffer {
  return Buffer.from("%PDF-1.4\njunk bytes with no objects, xref or trailer\n", "latin1");
}

export function nonPdfBuffer(): Buffer {
  return Buffer.from("Just some plain text, not a PDF at all.", "utf8");
}

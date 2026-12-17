import { HttpError } from "./http-error.js";

// Every message a user can act on, in one place: the API shows these verbatim.
export const STATEMENT_MESSAGES = {
  notAPdf: "That file isn't a PDF. Pick a PDF bank statement.",
  tooLarge: "That PDF is over 10 MB. Export a smaller statement.",
  passwordProtected: "That PDF is password-protected. Remove the password, then try again.",
  corrupt: "That PDF couldn't be opened. It may be damaged - export it again from your bank.",
  scanned:
    "This PDF has no selectable text, so it looks like a scan. Export a statement with text.",
  notAStatement:
    "That PDF doesn't look like a bank statement. Upload a statement that lists dates and amounts.",
  aiNotConfigured: "AI parsing isn't set up on this server yet.",
  aiUnavailable: "Couldn't read this statement right now. Try again in a moment.",
  noTransactions: "No transactions found in this statement.",
  unreadableRows: "Couldn't read any rows from this statement. Try a clearer PDF.",
  noFile: "Choose a PDF to upload.",
  wrongField: "Send the PDF in the file field.",
  nothingToSave: "Nothing to save.",
} as const;

/** A statement problem the user can fix; answered as a 422 with these words. */
export class StatementError extends HttpError {
  constructor(message: string) {
    super(message, 422);
    this.name = "StatementError";
  }
}

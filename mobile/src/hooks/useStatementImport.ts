import * as DocumentPicker from "expo-document-picker";
import { useCallback, useEffect, useState } from "react";
import { readErrorMessage } from "../services/api";
import * as statement from "../services/statement";
import { useDataVersion } from "./data-version-context";

export type ImportPhase = "empty" | "ready" | "reading" | "review" | "saving" | "saved";

export type StatementImport = {
  file: statement.StatementFile | null;
  pageCount: number | null;
  phase: ImportPhase;
  rows: statement.ReviewRow[];
  duplicates: boolean[];
  totals: statement.RowTotals | null;
  savedCount: number | null;
  error: string | null;
  pickFile: () => Promise<void>;
  clearFile: () => void;
  readRows: () => Promise<void>;
  updateRow: (id: string, patch: Partial<statement.ReviewRow>) => void;
  removeRow: (id: string) => void;
  save: () => Promise<void>;
};

/** Long enough that typing an amount does not call the server per keystroke. */
const SUMMARIZE_DELAY_MS = 500;

/**
 * One statement import end to end: pick, inspect, parse, review, save.
 * Totals and duplicate flags always come from the server, and nothing
 * reaches the ledger until save succeeds.
 */
export function useStatementImport(): StatementImport {
  const { bumpDataVersion } = useDataVersion();
  const [file, setFile] = useState<statement.StatementFile | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [phase, setPhase] = useState<ImportPhase>("empty");
  const [rows, setRows] = useState<statement.ReviewRow[]>([]);
  const [duplicates, setDuplicates] = useState<boolean[]>([]);
  const [totals, setTotals] = useState<statement.RowTotals | null>(null);
  const [savedCount, setSavedCount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setFile(null);
    setPageCount(null);
    setSavedCount(null);
    setRows([]);
    setDuplicates([]);
    setTotals(null);
    setError(null);
  }, []);

  const pickFile = useCallback(async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf" });
    if (result.canceled || result.assets.length === 0) return;
    const asset = result.assets[0];
    const chosen: statement.StatementFile = {
      uri: asset.uri,
      name: asset.name,
      size: asset.size ?? 0,
    };
    reset();
    setFile(chosen);
    setPhase("ready");
    try {
      setPageCount((await statement.inspectStatement(chosen)).pageCount);
    } catch (cause) {
      // Not a PDF, too large or damaged: drop it and say why in plain words.
      setError(readErrorMessage(cause));
      setFile(null);
      setPhase("empty");
    }
  }, [reset]);

  const clearFile = useCallback(() => {
    reset();
    setPhase("empty");
  }, [reset]);

  const readRows = useCallback(async () => {
    if (!file) return;
    setPhase("reading");
    setError(null);
    try {
      const parsed = await statement.parseStatement(file);
      const reviewRows = parsed.rows.map(statement.toReviewRow);
      setRows(reviewRows);
      setDuplicates(parsed.rows.map((row) => row.likelyDuplicate));
      setPhase("review");
    } catch (cause) {
      setError(readErrorMessage(cause));
      setPhase("ready");
    }
  }, [file]);

  const updateRow = useCallback((id: string, patch: Partial<statement.ReviewRow>) => {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }, []);
  const removeRow = useCallback((id: string) => {
    setRows((current) => current.filter((row) => row.id !== id));
  }, []);
  // Totals and duplicate flags are server figures, refreshed after each edit.
  useEffect(() => {
    if (phase !== "review" || !rows.every(statement.rowIsSendable)) return;
    const timer = setTimeout(() => {
      statement
        .summarizeStatement(rows.map(statement.toDraft))
        .then((summary) => {
          setDuplicates(summary.duplicates);
          setTotals(summary.totals);
        })
        .catch(() => undefined); // save shows the real validation message
    }, SUMMARIZE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [rows, phase]);

  const save = useCallback(async () => {
    setPhase("saving");
    setError(null);
    try {
      const result = await statement.confirmStatement(rows.map(statement.toDraft));
      setSavedCount(result.created);
      setPhase("saved");
      bumpDataVersion();
    } catch (cause) {
      setError(readErrorMessage(cause));
      setPhase("review");
    }
  }, [rows, bumpDataVersion]);

  return {
    file,
    pageCount,
    phase,
    rows,
    duplicates,
    totals,
    savedCount,
    error,
    pickFile,
    clearFile,
    readRows,
    updateRow,
    removeRow,
    save,
  };
}

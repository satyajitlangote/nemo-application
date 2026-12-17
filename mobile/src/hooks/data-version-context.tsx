import { ReactNode, createContext, useCallback, useContext, useMemo, useState } from "react";

/**
 * One version number that every money screen reads. Any successful mutation
 * bumps it, and screens pass it into their fetch dependencies - so adding,
 * editing or deleting anywhere refreshes the dashboard, budgets and lists
 * in one place instead of each screen inventing its own refresh.
 */
type DataVersionValue = {
  version: number;
  bumpDataVersion: () => void;
};

const DataVersionContext = createContext<DataVersionValue | null>(null);

export function DataVersionProvider({ children }: { children: ReactNode }) {
  const [version, setVersion] = useState(0);
  const bumpDataVersion = useCallback(() => setVersion((current) => current + 1), []);

  const value = useMemo(() => ({ version, bumpDataVersion }), [version, bumpDataVersion]);

  return <DataVersionContext.Provider value={value}>{children}</DataVersionContext.Provider>;
}

export function useDataVersion(): DataVersionValue {
  const value = useContext(DataVersionContext);
  if (!value) {
    throw new Error("useDataVersion must be used inside a DataVersionProvider.");
  }
  return value;
}

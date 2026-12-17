import { useCallback } from "react";
import { useDataVersion } from "./data-version-context";

/**
 * Wraps one API write so the shared data version bumps only after the API
 * accepts it: a successful change is what refreshes the dashboard, budgets
 * and lists, while a failure changes nothing.
 */
export function useBumpedMutation(): <T>(operation: () => Promise<T>) => Promise<T> {
  const { bumpDataVersion } = useDataVersion();

  return useCallback(
    async <T>(operation: () => Promise<T>): Promise<T> => {
      const result = await operation();
      bumpDataVersion();
      return result;
    },
    [bumpDataVersion],
  );
}

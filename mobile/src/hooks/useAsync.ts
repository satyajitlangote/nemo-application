import { DependencyList, useCallback, useEffect, useState } from "react";
import { readErrorMessage } from "../services/api";

type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
};

/**
 * Runs an async loader and tracks loading, error and data for a screen.
 *
 * Loading is derived rather than stored: it is true whenever the newest
 * request has not answered yet. That keeps setState out of the effect body
 * and means a changed dependency shows the loading state instead of stale
 * data from the previous one.
 */
export function useAsync<T>(loader: () => Promise<T>, dependencies: DependencyList): AsyncState<T> {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<{ key: string; data: T | null } | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  // One string that changes whenever the caller's values or reload changes.
  const requestKey = JSON.stringify([...dependencies, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  useEffect(() => {
    let cancelled = false;

    loader()
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, data });
          setFailure(null);
        }
      })
      .catch((cause: unknown) => {
        if (!cancelled) {
          setResult({ key: requestKey, data: null });
          setFailure(readErrorMessage(cause));
        }
      });

    return () => {
      cancelled = true;
    };
    // The caller passes a fresh function each render on purpose; only the
    // values it reads should trigger a refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const loading = result?.key !== requestKey;

  return {
    data: loading ? null : result?.data ?? null,
    loading,
    error: loading ? null : failure,
    reload,
  };
}

import { useCallback, useState } from "react";

type PullToRefresh = {
  refreshing: boolean;
  onRefresh: () => void;
};

/**
 * Wires a pull-down gesture to one or more reloads. The spinner tracks
 * "pulled since the last settle", so it stays up while the reloads the pull
 * kicked off are still running and drops the moment they finish - derived
 * during render rather than cleared from an effect.
 */
export function usePullToRefresh(reload: () => void, busy: boolean): PullToRefresh {
  const [pulled, setPulled] = useState(false);

  // React re-renders immediately for a render-phase update like this, so the
  // spinner never lingers after the data has landed.
  if (pulled && !busy) setPulled(false);

  const onRefresh = useCallback(() => {
    setPulled(true);
    reload();
  }, [reload]);

  return { refreshing: pulled && busy, onRefresh };
}

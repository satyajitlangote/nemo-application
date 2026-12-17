import { useCallback, useEffect, useRef, useState } from "react";
import { readErrorMessage } from "../services/api";
import {
  fetchTransactions,
  type TransactionDto,
  type TransactionListQuery,
} from "../services/transactions";
import { useDataVersion } from "./data-version-context";

export type TransactionListQueryInput = Omit<TransactionListQuery, "page">;

export type TransactionList = {
  items: TransactionDto[];
  total: number;
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  reload: () => void;
};

type ListState = {
  key: string;
  items: TransactionDto[];
  page: number;
  total: number;
  hasMore: boolean;
  error: string | null;
};

const EMPTY: ListState = { key: "", items: [], page: 1, total: 0, hasMore: false, error: null };

/**
 * The filtered, paginated expense list. Page 1 reloads whenever the query,
 * the shared data version or an explicit reload changes; older items stay
 * on screen while the next page is fetched, so filters never flash empty.
 */
export function useTransactionList(query: TransactionListQueryInput): TransactionList {
  const { version } = useDataVersion();
  const [state, setState] = useState<ListState>(EMPTY);
  const [reloadCount, setReloadCount] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const requestKey = JSON.stringify([query, version, reloadCount]);
  const requestIdRef = useRef(0);

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    fetchTransactions({ ...query, page: 1 })
      .then((page) => {
        if (requestId !== requestIdRef.current) return;
        setState({
          key: requestKey,
          items: page.items,
          page: page.page,
          total: page.total,
          hasMore: page.hasMore,
          error: null,
        });
      })
      .catch((cause: unknown) => {
        if (requestId !== requestIdRef.current) return;
        // Keep whatever was on screen; only the message is new.
        setState((current) => ({ ...current, key: requestKey, error: readErrorMessage(cause) }));
      });
    // The caller builds a fresh query object each render on purpose; only
    // the values inside it should trigger a refetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const loading = state.key !== requestKey;

  const loadMore = useCallback(async () => {
    if (loading || loadingMore || !state.hasMore) return;
    setLoadingMore(true);
    try {
      const page = await fetchTransactions({ ...query, page: state.page + 1 });
      setState((current) => ({
        ...current,
        items: [...current.items, ...page.items],
        page: page.page,
        total: page.total,
        hasMore: page.hasMore,
        error: null,
      }));
    } catch (cause: unknown) {
      setState((current) => ({ ...current, error: readErrorMessage(cause) }));
    } finally {
      setLoadingMore(false);
    }
  }, [loading, loadingMore, state.hasMore, state.page, query]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return {
    items: state.items,
    total: state.total,
    loading,
    loadingMore,
    error: state.key === requestKey ? state.error : null,
    hasMore: state.hasMore,
    loadMore,
    reload,
  };
}

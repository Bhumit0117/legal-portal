"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type AsyncRepositoryValue<T> = {
  value: T | null;
  loading: boolean;
  error: string;
  refresh: () => Promise<void>;
};

export function useAsyncRepositoryValue<T>(
  load: () => Promise<T>,
  subscribe?: (onChange: () => void) => () => void,
): AsyncRepositoryValue<T> {
  const [state, setState] = useState<Omit<AsyncRepositoryValue<T>, "refresh">>({
    value: null,
    loading: true,
    error: "",
  });
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const currentRequestId = ++requestId.current;
    setState((current) => ({ ...current, loading: true, error: "" }));

    try {
      const value = await load();
      if (requestId.current === currentRequestId) {
        setState({ value, loading: false, error: "" });
      }
    } catch (error) {
      if (requestId.current === currentRequestId) {
        setState((current) => ({
          ...current,
          loading: false,
          error:
            error instanceof Error
              ? error.message
              : "Saved information could not be loaded.",
        }));
      }
    }
  }, [load]);

  useEffect(() => {
    void refresh();
    const unsubscribe = subscribe?.(() => {
      void refresh();
    });

    return () => {
      requestId.current += 1;
      unsubscribe?.();
    };
  }, [refresh, subscribe]);

  return { ...state, refresh };
}

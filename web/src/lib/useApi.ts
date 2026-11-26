"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

/** GET `path` on mount (and when it changes). Pass null to skip. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(!!path);

  const load = useCallback(async () => {
    if (!path) { setData(undefined); setLoading(false); return; }
    try {
      setData(await api<T>(path));
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => { setLoading(!!path); load(); }, [path, load]);
  return { data, error, loading, reload: load, setData };
}

"use client";

/**
 * hooks/use-async.ts — runs one lib/api.ts call and tracks its state.
 * OWNER: Front end · Created by Dang in Step 1 (branch feat/frontend-homepage)
 *
 * Every screen must handle loading, empty, error and success (CLAUDE.md Section 7).
 * This hook gives components exactly those states so they never forget one:
 *   status: "loading" | "error" | "success"
 *   data:   the `data` field of the API envelope (when ok)
 *   error:  the human-readable `message` (when not ok, or the network failed)
 *   reload: call again (used by "Try again" buttons)
 *
 * How it knows it's loading: each result is saved with the inputs (`key`) that
 * produced it. Before the FIRST answer arrives we report "loading". After that, a
 * reload keeps showing the last answer until the new one lands (`refreshing: true`),
 * so the page doesn't flash skeletons or close open modals after every action.
 */

import { useCallback, useEffect, useState } from "react";
import type { ApiResponse } from "@/lib/api";

type State<T> =
  | { status: "loading"; data?: undefined; error?: undefined }
  | { status: "error"; data?: undefined; error: string }
  | { status: "success"; data: T; error?: undefined };

export function useAsync<T>(fn: () => Promise<ApiResponse<T>>, deps: unknown[]) {
  const [tick, setTick] = useState(0);
  const key = JSON.stringify([...deps, tick]);
  const [result, setResult] = useState<{ key: string; state: State<T> } | null>(null);

  useEffect(() => {
    let cancelled = false; // ignore late answers after the inputs changed
    fn()
      .then((res) => {
        if (cancelled) return;
        const state: State<T> =
          res.ok && res.data !== undefined ? { status: "success", data: res.data } : { status: "error", error: res.message };
        setResult({ key, state });
      })
      .catch(() => {
        if (!cancelled) setResult({ key, state: { status: "error", error: "Network error. Check your connection and try again." } });
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const state: State<T> = result ? result.state : { status: "loading" };
  const refreshing = !!result && result.key !== key;
  return { ...state, refreshing, reload };
}

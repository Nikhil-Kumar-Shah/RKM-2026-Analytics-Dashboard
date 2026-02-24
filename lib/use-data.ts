import { useDataContext } from "@/lib/data-context";
import type { AnalyticsPayload, MasterRecord } from "@/app/api/data/route";

export type { AnalyticsPayload, MasterRecord };

/**
 * Reads from the single DataProvider context in the root layout.
 * Data is fetched exactly once; every page gets it instantly from memory -
 * zero loading time on navigation.
 */
export function useData() {
  const { payload, isLoading, error } = useDataContext();
  return {
    data: payload?.masterData ?? ([] as MasterRecord[]),
    metrics: payload,
    isLoading,
    error,
  };
}

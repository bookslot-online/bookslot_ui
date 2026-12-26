"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchStatisticsSummary } from "@/lib/bookslot/statisticsApi";

export function useAdminStatistics(workspaceId: string, fromIso: string, toIso: string) {
  const query = useQuery({
    queryKey: ["bookslot", "statistics", workspaceId, fromIso, toIso],
    queryFn: () => fetchStatisticsSummary(workspaceId, fromIso, toIso),
    enabled: Boolean(workspaceId && fromIso && toIso),
  });
  return { ...query, isLoading: !workspaceId || query.isLoading };
}

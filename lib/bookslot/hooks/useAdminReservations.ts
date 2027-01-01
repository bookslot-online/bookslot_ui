"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchReservations } from "@/lib/bookslot/adminApi";

/** SSR has no JWT yet; treat that as loading so empty-state HTML does not mismatch. */
export function isAdminReservationsPending(workspaceId: string, queryLoading: boolean): boolean {
  return !workspaceId || queryLoading;
}

export function useAdminReservations(workspaceId: string, fromIso: string, toIso: string) {
  const query = useQuery({
    queryKey: ["bookslot", "reservations", workspaceId, fromIso, toIso],
    queryFn: () => fetchReservations(workspaceId, fromIso, toIso),
    enabled: Boolean(workspaceId && fromIso && toIso),
    refetchInterval: 8_000,
    refetchOnWindowFocus: true,
  });
  return { ...query, isLoading: isAdminReservationsPending(workspaceId, query.isLoading) };
}
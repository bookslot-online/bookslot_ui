"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchReservations } from "@/lib/bookslot/adminApi";

export function useAdminReservations(workspaceId: string, fromIso: string, toIso: string) {
  return useQuery({
    queryKey: ["bookslot", "reservations", workspaceId, fromIso, toIso],
    queryFn: () => fetchReservations(workspaceId, fromIso, toIso),
    enabled: Boolean(workspaceId && fromIso && toIso),
  });
}
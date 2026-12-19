import { useQuery } from "@tanstack/react-query";
import { peekAdminEntity } from "@/lib/admin/adminEntityCache";
import { ADMIN_QUERY_STALE_MS, adminPatronsEntityKey, adminPatronsQueryKey } from "@/lib/admin/adminQueryKeys";
import { fetchPatrons, type PatronAdminDto } from "@/lib/bookslot/patronsAdminApi";

export function peekAdminPatrons(workspaceId: string): PatronAdminDto[] | undefined {
  if (!workspaceId) return undefined;
  return peekAdminEntity<PatronAdminDto[]>(adminPatronsEntityKey(workspaceId));
}

export function useAdminPatrons(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: adminPatronsQueryKey(workspaceId),
    queryFn: () => fetchPatrons(workspaceId),
    enabled: enabled && Boolean(workspaceId),
    staleTime: ADMIN_QUERY_STALE_MS,
    placeholderData: () => peekAdminPatrons(workspaceId),
  });
}

import { useQuery } from "@tanstack/react-query";
import { peekAdminEntity } from "@/lib/admin/adminEntityCache";
import {
  ADMIN_QUERY_STALE_MS,
  adminTreatmentsEntityKey,
  adminTreatmentsQueryKey,
} from "@/lib/admin/adminQueryKeys";
import { fetchAdminTreatments, type TreatmentAdminDto } from "@/lib/bookslot/treatmentsAdminApi";

export function peekAdminTreatments(workspaceId: string): TreatmentAdminDto[] | undefined {
  if (!workspaceId) return undefined;
  return peekAdminEntity<TreatmentAdminDto[]>(adminTreatmentsEntityKey(workspaceId));
}

export function useAdminTreatments(workspaceId: string, enabled = true) {
  return useQuery({
    queryKey: adminTreatmentsQueryKey(workspaceId),
    queryFn: () => fetchAdminTreatments(workspaceId),
    enabled: enabled && Boolean(workspaceId),
    staleTime: ADMIN_QUERY_STALE_MS,
    placeholderData: () => peekAdminTreatments(workspaceId),
  });
}

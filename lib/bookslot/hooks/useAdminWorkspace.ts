import { useQuery } from "@tanstack/react-query";
import { ADMIN_QUERY_STALE_MS, adminWorkspaceQueryKey } from "@/lib/admin/adminQueryKeys";
import { peekAdminWorkspace } from "@/lib/bookslot/adminWorkspaceCache";
import { fetchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";

export function useAdminWorkspace(workspaceId: string, skipAuthRedirect?: boolean) {
  return useQuery({
    queryKey: adminWorkspaceQueryKey(workspaceId),
    queryFn: () => fetchAdminWorkspace(workspaceId, skipAuthRedirect),
    enabled: Boolean(workspaceId),
    staleTime: ADMIN_QUERY_STALE_MS,
    placeholderData: () => peekAdminWorkspace(workspaceId),
  });
}

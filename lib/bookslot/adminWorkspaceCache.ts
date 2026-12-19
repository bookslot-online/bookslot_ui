import { peekAdminEntity, rememberAdminEntity } from "@/lib/admin/adminEntityCache";
import { cacheAdminQueryData } from "@/lib/admin/adminQueryClient";
import { adminWorkspaceQueryKey } from "@/lib/admin/adminQueryKeys";
import { persistSalonBrandFromWorkspace } from "@/lib/theme/salonAccent";
import type { WorkspaceAdminDto } from "./workspaceAdminApi";

export function workspaceCacheKey(workspaceId: string): string {
  return `workspace:${workspaceId}`;
}

export function rememberAdminWorkspace(dto: WorkspaceAdminDto): void {
  rememberAdminEntity(workspaceCacheKey(dto.id), dto);
  cacheAdminQueryData(adminWorkspaceQueryKey(dto.id), dto);
  persistSalonBrandFromWorkspace(dto);
}

export function peekAdminWorkspace(workspaceId: string): WorkspaceAdminDto | undefined {
  if (!workspaceId) return undefined;
  return peekAdminEntity<WorkspaceAdminDto>(workspaceCacheKey(workspaceId));
}

import { rememberAdminEntity } from "@/lib/admin/adminEntityCache";
import { cacheAdminQueryData } from "@/lib/admin/adminQueryClient";
import { adminSettingsQueryKey } from "@/lib/admin/adminQueryKeys";
import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";
import type { WorkspacePrefs } from "@/lib/admin/workspacePrefs";

const API_BASE = getApiBase();

export function shouldFetchWorkspaceSettings(workspaceId: string | null | undefined): boolean {
  return Boolean(workspaceId && workspaceId.trim());
}

export type WorkspaceSettingsDto = WorkspacePrefs & {
  workspaceId?: string;
  channels?: Record<string, boolean>;
  integrations?: Record<string, boolean>;
};

function rememberSettings(workspaceId: string, dto: WorkspaceSettingsDto): WorkspaceSettingsDto {
  rememberAdminEntity(`settings:${workspaceId}`, dto);
  cacheAdminQueryData(adminSettingsQueryKey(workspaceId), dto);
  return dto;
}

export async function fetchWorkspaceSettings(workspaceId: string): Promise<WorkspaceSettingsDto> {
  const dto = await fetchJSON<WorkspaceSettingsDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/settings`,
  );
  return rememberSettings(workspaceId, dto);
}

export async function patchWorkspaceSettings(
  workspaceId: string,
  patch: Partial<WorkspaceSettingsDto>,
): Promise<WorkspaceSettingsDto> {
  const dto = await fetchJSON<WorkspaceSettingsDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/settings`,
    { method: "PATCH", body: JSON.stringify(patch) },
  );
  return rememberSettings(workspaceId, dto);
}

export async function mockSendNotification(
  workspaceId: string,
  channel: string,
  message: string,
): Promise<WorkspaceSettingsDto> {
  const dto = await fetchJSON<WorkspaceSettingsDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/notifications/mock-send`,
    { method: "POST", body: JSON.stringify({ channel, message }) },
  );
  return rememberSettings(workspaceId, dto);
}
import { fetchJSON } from "@/lib/api";
import type { WorkspacePrefs } from "@/lib/admin/workspacePrefs";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type WorkspaceSettingsDto = WorkspacePrefs & {
  workspaceId?: string;
  channels?: Record<string, boolean>;
  integrations?: Record<string, boolean>;
};

export async function fetchWorkspaceSettings(workspaceId: string): Promise<WorkspaceSettingsDto> {
  return fetchJSON<WorkspaceSettingsDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/settings`,
  );
}

export async function patchWorkspaceSettings(
  workspaceId: string,
  patch: Partial<WorkspaceSettingsDto>,
): Promise<WorkspaceSettingsDto> {
  return fetchJSON<WorkspaceSettingsDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/settings`,
    { method: "PATCH", body: JSON.stringify(patch) },
  );
}

export async function mockSendNotification(
  workspaceId: string,
  channel: string,
  message: string,
): Promise<WorkspaceSettingsDto> {
  return fetchJSON<WorkspaceSettingsDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}/notifications/mock-send`,
    { method: "POST", body: JSON.stringify({ channel, message }) },
  );
}
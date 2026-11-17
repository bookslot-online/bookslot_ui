import { fetchJSON } from "@/lib/api";
import type { WeeklyHourBlock } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type WorkspaceAdminDto = {
  id: string;
  hostLabel: string;
  titlesByLocale: Record<string, string>;
  taglineByLocale?: Record<string, string>;
  aboutByLocale: Record<string, string>;
  city?: string;
  phoneE164?: string;
  instagramHandle?: string;
  logoAssetPath?: string;
  heroAssetPath?: string;
  accentColorHex?: string;
  ianaTimeZone?: string;
  weeklyHours?: WeeklyHourBlock[];
  published?: boolean;
};

export async function fetchAdminWorkspace(workspaceId: string): Promise<WorkspaceAdminDto> {
  return fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}`,
  );
}

export async function patchAdminWorkspace(
  workspaceId: string,
  patch: Partial<WorkspaceAdminDto>,
): Promise<WorkspaceAdminDto> {
  return fetchJSON<WorkspaceAdminDto>(
    `${API_BASE}/api/v1/bookslot/admin/workspaces/${encodeURIComponent(workspaceId)}`,
    {
      method: "PATCH",
      body: JSON.stringify(patch),
    },
  );
}
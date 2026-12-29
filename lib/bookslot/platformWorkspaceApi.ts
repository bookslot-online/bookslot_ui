import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";
import type { WorkspaceAdminDto } from "./workspaceAdminApi";

const API_BASE = getApiBase();

export type PlatformWorkspaceDto = {
  workspace: WorkspaceAdminDto;
  claimStatus?: string | null;
  claimedAt?: string | null;
  tokenExpiresAt?: string | null;
  token?: string | null;
  tokenExpired?: boolean;
};

export type IssueClaimTokenResponse = {
  token: string;
  expiresAt: string;
  workspaceId: string;
  hostLabel: string;
};

export type PublicClaimDto = {
  hostLabel?: string;
  title?: string;
  status: "UNCLAIMED" | "CLAIMED" | "EXPIRED" | "INVALID" | string;
  expiresAt?: string | null;
};

export async function fetchPlatformWorkspaces(): Promise<PlatformWorkspaceDto[]> {
  return fetchJSON<PlatformWorkspaceDto[]>(`${API_BASE}/api/v1/bookslot/platform/workspaces`);
}

export async function createPlatformWorkspace(body: {
  hostLabel: string;
  defaultCurrency?: string;
  displayName?: string;
  city?: string;
}): Promise<PlatformWorkspaceDto> {
  return fetchJSON<PlatformWorkspaceDto>(`${API_BASE}/api/v1/bookslot/platform/workspaces`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function issuePlatformClaimToken(workspaceId: string): Promise<IssueClaimTokenResponse> {
  return fetchJSON<IssueClaimTokenResponse>(
    `${API_BASE}/api/v1/bookslot/platform/workspaces/${encodeURIComponent(workspaceId)}/claim-tokens`,
    { method: "POST", body: "{}" },
  );
}

export async function publishPlatformWorkspace(workspaceId: string): Promise<void> {
  await fetchJSON(
    `${API_BASE}/api/v1/bookslot/platform/workspaces/${encodeURIComponent(workspaceId)}:publish`,
    { method: "POST", body: "{}" },
  );
}

export async function deletePlatformWorkspace(workspaceId: string): Promise<void> {
  await fetchJSON(
    `${API_BASE}/api/v1/bookslot/platform/workspaces/${encodeURIComponent(workspaceId)}`,
    { method: "DELETE" },
  );
}

export async function fetchPublicClaim(token: string): Promise<PublicClaimDto> {
  return fetchJSON<PublicClaimDto>(
    `${API_BASE}/api/v1/bookslot/public/claim/${encodeURIComponent(token)}`,
    undefined,
    true,
  );
}

export async function claimWorkspace(
  token: string,
  contentResponsibilityAcceptedAt?: string,
): Promise<void> {
  await fetchJSON<{ ok?: boolean }>(
    `${API_BASE}/api/v1/bookslot/public/workspaces:claim`,
    {
      method: "POST",
      body: JSON.stringify({
        token,
        ...(contentResponsibilityAcceptedAt ? { contentResponsibilityAcceptedAt } : {}),
      }),
    },
    true,
  );
}

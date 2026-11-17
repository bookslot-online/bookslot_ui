import { fetchJSON } from "@/lib/api";
import type { WorkspaceAdminDto } from "./workspaceAdminApi";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type HostLabelAvailabilityReason = "ok" | "invalid" | "reserved" | "taken";

export type HostLabelAvailabilityDto = {
  available: boolean;
  reason: HostLabelAvailabilityReason;
};

export type OnboardingWorkspaceResponse = {
  workspace: WorkspaceAdminDto;
  accessToken: string;
};

export async function fetchHostLabelAvailability(label: string, init?: RequestInit): Promise<HostLabelAvailabilityDto> {
  return fetchJSON<HostLabelAvailabilityDto>(
    `${API_BASE}/api/v1/bookslot/public/host-labels/${encodeURIComponent(label)}/available`,
    init,
  );
}

export async function createOnboardingWorkspace(hostLabel: string): Promise<OnboardingWorkspaceResponse> {
  return fetchJSON<OnboardingWorkspaceResponse>(`${API_BASE}/api/v1/bookslot/onboarding/workspaces`, {
    method: "POST",
    body: JSON.stringify({ hostLabel }),
  });
}

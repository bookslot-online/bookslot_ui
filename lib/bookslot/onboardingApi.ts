import { fetchJSON } from "@/lib/api";
import type { TreatmentAdminDto } from "./treatmentsAdminApi";
import type { WorkspaceAdminDto } from "./workspaceAdminApi";
import type { OnboardingTreatmentPayload } from "./onboardingTreatments";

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

export async function putOnboardingTreatments(
  workspaceId: string,
  treatments: OnboardingTreatmentPayload[],
): Promise<TreatmentAdminDto[]> {
  return fetchJSON<TreatmentAdminDto[]>(
    `${API_BASE}/api/v1/bookslot/onboarding/workspaces/${encodeURIComponent(workspaceId)}/treatments`,
    {
      method: "PUT",
      body: JSON.stringify({ treatments }),
    },
  );
}

export type OnboardingPublishResponse = {
  hostLabel: string;
  workspaceId: string;
  published: boolean;
};

export async function publishOnboardingWorkspace(workspaceId: string): Promise<OnboardingPublishResponse> {
  return fetchJSON<OnboardingPublishResponse>(
    `${API_BASE}/api/v1/bookslot/onboarding/workspaces/${encodeURIComponent(workspaceId)}:publish`,
    { method: "POST" },
  );
}

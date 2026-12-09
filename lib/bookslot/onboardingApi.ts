import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";
import type { TreatmentAdminDto } from "./treatmentsAdminApi";
import type { WorkspaceAdminDto } from "./workspaceAdminApi";
import type { OnboardingTreatmentPayload } from "./onboardingTreatments";

const API_BASE = getApiBase();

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

export async function createOnboardingWorkspace(
  hostLabel: string,
  defaultCurrency = "CZK",
): Promise<OnboardingWorkspaceResponse> {
  return fetchJSON<OnboardingWorkspaceResponse>(
    `${API_BASE}/api/v1/bookslot/onboarding/workspaces`,
    {
      method: "POST",
      body: JSON.stringify({ hostLabel, defaultCurrency }),
    },
    true,
  );
}

export async function putOnboardingTreatments(
  workspaceId: string,
  treatments: OnboardingTreatmentPayload[],
  sourceLocale?: string,
): Promise<TreatmentAdminDto[]> {
  return fetchJSON<TreatmentAdminDto[]>(
    `${API_BASE}/api/v1/bookslot/onboarding/workspaces/${encodeURIComponent(workspaceId)}/treatments`,
    {
      method: "PUT",
      body: JSON.stringify({ treatments, sourceLocale }),
    },
  );
}

export type OnboardingPublishResponse = {
  hostLabel: string;
  workspaceId: string;
  published: boolean;
};

export async function publishOnboardingWorkspace(
  workspaceId: string,
  contentResponsibilityAcceptedAt: string,
): Promise<OnboardingPublishResponse> {
  return fetchJSON<OnboardingPublishResponse>(
    `${API_BASE}/api/v1/bookslot/onboarding/workspaces/${encodeURIComponent(workspaceId)}:publish`,
    {
      method: "POST",
      body: JSON.stringify({ contentResponsibilityAcceptedAt }),
    },
  );
}

import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type PrivacyDeletionRequestBody = {
  hostLabel?: string;
  phone: string;
  name?: string;
  message?: string;
};

export type PublicIntakeAck = {
  id: string;
  createdAt: string;
};

export async function submitPrivacyDeletionRequest(
  body: PrivacyDeletionRequestBody,
): Promise<PublicIntakeAck> {
  return fetchJSON<PublicIntakeAck>(`${API_BASE}/api/v1/bookslot/public/privacy-deletion-requests`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export type ContentReportKind = "copyright" | "personal_data" | "illegal" | "other";

export type ContentReportRequestBody = {
  hostLabel?: string;
  url?: string;
  kind: ContentReportKind;
  email: string;
  details: string;
};

export type PublicIntakeAck = {
  id: string;
  createdAt: string;
};

export async function submitContentReport(body: ContentReportRequestBody): Promise<PublicIntakeAck> {
  return fetchJSON<PublicIntakeAck>(`${API_BASE}/api/v1/bookslot/public/content-reports`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

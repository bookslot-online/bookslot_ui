import { fetchJSON } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type TreatmentAdminDto = {
  id: string;
  workspaceId: string;
  titlesByLocale: Record<string, string>;
  descriptionsByLocale: Record<string, string>;
  priceMinorUnits: number;
  durationMinutes: number;
  coverAssetPath?: string;
  sortIndex: number;
  published: boolean;
};

export async function fetchAdminTreatments(workspaceId: string): Promise<TreatmentAdminDto[]> {
  const u = new URL(`${API_BASE}/api/v1/bookslot/admin/treatments`);
  u.searchParams.set("workspaceId", workspaceId);
  return fetchJSON<TreatmentAdminDto[]>(u.toString());
}

export async function createTreatment(body: Omit<TreatmentAdminDto, "id"> & { id?: string }): Promise<TreatmentAdminDto> {
  return fetchJSON<TreatmentAdminDto>(`${API_BASE}/api/v1/bookslot/admin/treatments`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function deleteTreatment(id: string): Promise<void> {
  await fetchJSON<void>(`${API_BASE}/api/v1/bookslot/admin/treatments/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
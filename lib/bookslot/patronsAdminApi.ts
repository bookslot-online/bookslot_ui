import { rememberAdminEntity } from "@/lib/admin/adminEntityCache";
import { cacheAdminQueryData } from "@/lib/admin/adminQueryClient";
import { adminPatronsEntityKey, adminPatronsQueryKey } from "@/lib/admin/adminQueryKeys";
import { fetchJSON } from "@/lib/api";
import { apiUrl, getApiBase } from "@/lib/apiBase";
import type { ReservationPublicDto } from "./types";

const API_BASE = getApiBase();

export type PatronAdminDto = {
  id: string;
  workspaceId: string;
  givenName: string;
  familyName?: string;
  phoneE164: string;
  email?: string;
  note?: string;
  locale?: string;
  staffAttestedConsentAt?: string;
  visitCount?: number;
  lastVisitAt?: string | null;
  nextVisitAt?: string | null;
};

export async function fetchPatrons(workspaceId: string): Promise<PatronAdminDto[]> {
  const u = apiUrl("/api/v1/bookslot/admin/patrons");
  u.searchParams.set("workspaceId", workspaceId);
  const items = await fetchJSON<PatronAdminDto[]>(u.toString());
  rememberAdminEntity(adminPatronsEntityKey(workspaceId), items);
  cacheAdminQueryData(adminPatronsQueryKey(workspaceId), items);
  return items;
}

export async function fetchPatron(id: string): Promise<PatronAdminDto> {
  return fetchJSON<PatronAdminDto>(`${API_BASE}/api/v1/bookslot/admin/patrons/${encodeURIComponent(id)}`);
}

export async function fetchPatronReservations(id: string): Promise<ReservationPublicDto[]> {
  return fetchJSON<ReservationPublicDto[]>(
    `${API_BASE}/api/v1/bookslot/admin/patrons/${encodeURIComponent(id)}/reservations`,
  );
}

export async function createPatron(
  body: Omit<PatronAdminDto, "id"> & { staffAttestedConsentAt?: string },
): Promise<PatronAdminDto> {
  return fetchJSON<PatronAdminDto>(`${API_BASE}/api/v1/bookslot/admin/patrons`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function patchPatron(id: string, patch: Partial<PatronAdminDto>): Promise<PatronAdminDto> {
  return fetchJSON<PatronAdminDto>(`${API_BASE}/api/v1/bookslot/admin/patrons/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function deletePatron(id: string): Promise<void> {
  await fetchJSON<void>(`${API_BASE}/api/v1/bookslot/admin/patrons/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
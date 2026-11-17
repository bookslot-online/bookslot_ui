import { fetchJSON } from "@/lib/api";
import type { ReservationPublicDto } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type PatronAdminDto = {
  id: string;
  workspaceId: string;
  givenName: string;
  familyName: string;
  phoneE164: string;
  email?: string;
  note?: string;
};

export async function fetchPatrons(workspaceId: string): Promise<PatronAdminDto[]> {
  const u = new URL(`${API_BASE}/api/v1/bookslot/admin/patrons`);
  u.searchParams.set("workspaceId", workspaceId);
  return fetchJSON<PatronAdminDto[]>(u.toString());
}

export async function fetchPatron(id: string): Promise<PatronAdminDto> {
  return fetchJSON<PatronAdminDto>(`${API_BASE}/api/v1/bookslot/admin/patrons/${encodeURIComponent(id)}`);
}

export async function fetchPatronReservations(id: string): Promise<ReservationPublicDto[]> {
  return fetchJSON<ReservationPublicDto[]>(
    `${API_BASE}/api/v1/bookslot/admin/patrons/${encodeURIComponent(id)}/reservations`,
  );
}

export async function createPatron(body: Omit<PatronAdminDto, "id">): Promise<PatronAdminDto> {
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
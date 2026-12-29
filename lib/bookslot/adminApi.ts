import { fetchJSON } from "@/lib/api";
import { apiUrl, getApiBase } from "@/lib/apiBase";
import type { ReservationPublicDto } from "./types";

const API_BASE = getApiBase();

export async function fetchReservations(
  workspaceId: string,
  fromIso: string,
  toIso: string,
): Promise<ReservationPublicDto[]> {
  const u = apiUrl("/api/v1/bookslot/admin/reservations");
  u.searchParams.set("workspaceId", workspaceId);
  u.searchParams.set("from", fromIso);
  u.searchParams.set("to", toIso);
  return fetchJSON<ReservationPublicDto[]>(u.toString());
}

export async function createAdminReservation(body: {
  workspaceId: string;
  treatmentId: string;
  patronId: string;
  startsAt: string;
  durationMinutes: number;
  optionId?: string;
}): Promise<ReservationPublicDto> {
  return fetchJSON<ReservationPublicDto>(`${API_BASE}/api/v1/bookslot/admin/reservations`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function createBusyBlocks(body: {
  workspaceId: string;
  startsAt: string;
  durationMinutes: number;
  note?: string;
  repeatWeeks?: number;
}): Promise<ReservationPublicDto[]> {
  return fetchJSON<ReservationPublicDto[]>(`${API_BASE}/api/v1/bookslot/admin/reservations/blocks`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function patchReservationStatus(
  id: string,
  status: ReservationPublicDto["status"],
): Promise<ReservationPublicDto> {
  return fetchJSON<ReservationPublicDto>(
    `${API_BASE}/api/v1/bookslot/admin/reservations/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}

export async function deleteReservation(id: string): Promise<void> {
  await fetchJSON<void>(`${API_BASE}/api/v1/bookslot/admin/reservations/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
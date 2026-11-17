import { fetchJSON } from "@/lib/api";
import type { ReservationPublicDto } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export async function fetchReservations(
  workspaceId: string,
  fromIso: string,
  toIso: string,
): Promise<ReservationPublicDto[]> {
  const u = new URL(`${API_BASE}/api/v1/bookslot/admin/reservations`);
  u.searchParams.set("workspaceId", workspaceId);
  u.searchParams.set("from", fromIso);
  u.searchParams.set("to", toIso);
  return fetchJSON<ReservationPublicDto[]>(u.toString());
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
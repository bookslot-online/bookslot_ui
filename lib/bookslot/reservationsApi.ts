import type { ReservationPublicDto } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:9999";

export type CreateReservationBody = {
  workspaceId: string;
  treatmentId: string;
  startsAt: string;
  guestGivenName: string;
  guestFamilyName: string;
  guestPhone: string;
  visitorLocale: string;
};

export async function requestReservation(body: CreateReservationBody): Promise<ReservationPublicDto> {
  const res = await fetch(`${API_BASE}/api/v1/bookslot/public/reservations:request`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let reason = text;
    try {
      const json = JSON.parse(text) as { reason?: string; message?: string };
      reason = json.reason ?? json.message ?? text;
    } catch {
      /* plain text from Spring */
    }
    throw new Error(reason || `reservation_failed:${res.status}`);
  }
  return res.json();
}
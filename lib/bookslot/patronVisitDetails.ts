import { pickOwnerText } from "./localized";
import type { ReservationTreatmentSnapshotDto } from "./types";

export function patronVisitServiceTitle(snapshot?: ReservationTreatmentSnapshotDto | null): string {
  return pickOwnerText(snapshot?.titlesByLocale).trim();
}

export function formatPatronVisitWhen(
  startsAt: string,
  durationMinutes: number | undefined,
  dateLocale: string,
): string {
  const start = new Date(startsAt);
  if (Number.isNaN(start.getTime())) return startsAt;
  const end = new Date(start);
  if (durationMinutes) end.setMinutes(end.getMinutes() + durationMinutes);
  const day = start.toLocaleDateString(dateLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const from = start.toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" });
  const to = durationMinutes
    ? end.toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit" })
    : "";
  return to ? `${day} · ${from}–${to}` : `${day} · ${from}`;
}

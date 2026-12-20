import { formatDurationForLocale } from "@/lib/bookslot/formatDuration";
import { formatMinorUnits, pickLocalized } from "@/lib/bookslot/localized";
import type { ReservationPublicDto } from "@/lib/bookslot/types";

export function calendarEventGuestLine(
  reservation: ReservationPublicDto,
  blockedFallback: string,
): string {
  if (reservation.status === "BLOCKED") {
    return reservation.guestGivenName?.trim() || blockedFallback;
  }
  return `${reservation.guestGivenName ?? ""} ${reservation.guestFamilyName ?? ""}`.trim();
}

export function calendarEventServiceLine(reservation: ReservationPublicDto, locale: string): string {
  return pickLocalized(reservation.treatmentSnapshot?.titlesByLocale, locale).trim();
}

export function calendarEventTimeLine(reservation: ReservationPublicDto, timeLocale: string): string {
  return new Date(reservation.startsAt).toLocaleTimeString(timeLocale, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function calendarEventMetaParts(
  reservation: ReservationPublicDto,
  timeLocale: string,
  locale: string,
  options?: { includeTime?: boolean },
): string[] {
  const snap = reservation.treatmentSnapshot;
  const parts: string[] = [];
  if (options?.includeTime !== false) {
    parts.push(calendarEventTimeLine(reservation, timeLocale));
  }
  if (snap?.durationMinutes) {
    parts.push(formatDurationForLocale(snap.durationMinutes, locale));
  }
  if (reservation.status !== "BLOCKED" && snap?.priceMinorUnits != null) {
    parts.push(formatMinorUnits(snap.priceMinorUnits, snap.currency, timeLocale));
  }
  return parts;
}

export function calendarEventMetaLine(
  reservation: ReservationPublicDto,
  timeLocale: string,
  locale: string,
  options?: { includeTime?: boolean },
): string {
  return calendarEventMetaParts(reservation, timeLocale, locale, options).join(" · ");
}

/** Month grid: time, service, duration — fits one truncated line. */
export function calendarEventMonthDetailLine(
  reservation: ReservationPublicDto,
  timeLocale: string,
  locale: string,
): string {
  const parts: string[] = [calendarEventTimeLine(reservation, timeLocale)];
  const service = calendarEventServiceLine(reservation, locale);
  if (service) parts.push(service);
  const duration = reservation.treatmentSnapshot?.durationMinutes;
  if (duration) parts.push(formatDurationForLocale(duration, locale));
  return parts.join(" · ");
}
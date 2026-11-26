function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function clockNow(now?: Date): Date {
  if (now) return now;
  if (typeof window === "undefined") return new Date(0);
  return new Date();
}

/** Local calendar min date (YYYY-MM-DD) — no bookings in the past. */
export function minBookingDateLocal(now?: Date): string {
  return formatLocalDate(clockNow(now));
}

/** Last bookable local calendar day (YYYY-MM-DD), inclusive of today + leadDays. */
export function maxBookingDateLocal(leadDays: number, now?: Date): string {
  const end = new Date(clockNow(now));
  end.setDate(end.getDate() + leadDays);
  return formatLocalDate(end);
}

/** Combine HTML date + time into ISO-8601 instant (local interpretation). */
export function toReservationStartsAt(date: string, time: string): string {
  if (!date || !time) throw new Error("date_and_time_required");
  const parsed = new Date(`${date}T${time}:00`);
  if (Number.isNaN(parsed.getTime())) throw new Error("invalid_datetime");
  return parsed.toISOString();
}
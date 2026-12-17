import { mapPatronAdminError } from "./mapPatronAdminError";

export function mapCalendarSaveError(
  raw: string,
  copy: { slotConflict: string; patronExists: string; clientConsent: string },
  durationInvalid: string,
): string {
  if (raw.includes("slot_conflict")) return copy.slotConflict;
  if (raw.includes("duration_invalid") || raw.includes("duration_required")) return durationInvalid;
  return mapPatronAdminError(raw, copy);
}

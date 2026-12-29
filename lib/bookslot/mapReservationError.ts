import { lockMessageFromUnknown } from "@/lib/auth/authHttpError";
import type { UiCopy } from "@/lib/i18n/ui-strings";

const CODE_MAP: Record<string, keyof UiCopy> = {
  workspace_not_found: "errWorkspace",
  treatment_not_found: "errTreatment",
  starts_at_invalid: "errDateTime",
  starts_at_required: "errDateTime",
  duration_required: "errDurationInvalid",
  duration_invalid: "errDurationInvalid",
  option_required: "errOptionRequired",
  option_unknown: "errOptionRequired",
  outside_opening_hours: "errOutsideHours",
  slot_conflict: "errSlotConflict",
  starts_at_past: "errPast",
  booking_beyond_lead_days: "errBeyondLead",
  guest_phone_invalid: "phoneInvalid",
  subscription_required: "errSubscriptionRequired",
};

export function mapReservationError(raw: string, copy: UiCopy): string {
  for (const [code, key] of Object.entries(CODE_MAP)) {
    if (raw.includes(code)) return copy[key];
  }
  return copy.errGeneric;
}

export function mapReservationFailure(err: unknown, copy: UiCopy): string {
  const lock = lockMessageFromUnknown(err, copy.errRateLimited);
  if (lock) return lock;
  const raw = err instanceof Error ? err.message : "booking_failed";
  return mapReservationError(raw, copy);
}
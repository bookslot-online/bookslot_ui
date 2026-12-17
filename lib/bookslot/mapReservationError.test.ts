import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { authLockMessage } from "@/lib/auth/authHttpError";
import { mapReservationError, mapReservationFailure } from "./mapReservationError";
import { uiStrings } from "@/lib/i18n/ui-strings";

describe("mapReservationError", () => {
  it("maps booking_beyond_lead_days and slot_conflict", () => {
    const en = uiStrings("en");
    const uk = uiStrings("uk");
    expect(mapReservationError("booking_beyond_lead_days", en)).toBe(en.errBeyondLead);
    expect(mapReservationError("slot_conflict: foo", en)).toBe(en.errSlotConflict);
    expect(mapReservationError("booking_beyond_lead_days", uk)).toBe(uk.errBeyondLead);
    expect(mapReservationError("guest_phone_invalid", en)).toBe(en.phoneInvalid);
    expect(mapReservationError("subscription_required", en)).toBe(en.errSubscriptionRequired);
    expect(mapReservationError("subscription_required: guest bookings paused", uk)).toBe(uk.errSubscriptionRequired);
    expect(mapReservationError("duration_required", en)).toBe(en.errDurationInvalid);
    expect(mapReservationError("duration_invalid", en)).toBe(en.errDurationInvalid);
  });

  it("maps RATE_LIMITED 429 with {time}", () => {
    const en = uiStrings("en");
    const err = new ApiRequestError("slow", 429, "RATE_LIMITED", 12);
    expect(mapReservationFailure(err, en)).toBe(authLockMessage(en.errRateLimited, 12));
  });
});
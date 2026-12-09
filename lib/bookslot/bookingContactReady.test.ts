import { describe, expect, it } from "vitest";
import { isBookingContactReady } from "./bookingContactReady";

describe("isBookingContactReady", () => {
  it("allows booking with first name and valid phone, without last name", () => {
    expect(isBookingContactReady("Olena", true, true)).toBe(true);
    expect(isBookingContactReady("  Olena  ", true, true)).toBe(true);
  });

  it("blocks booking without a first name or a valid phone", () => {
    expect(isBookingContactReady("", true, true)).toBe(false);
    expect(isBookingContactReady("Olena", false, true)).toBe(false);
  });

  it("blocks booking until guest consent is checked", () => {
    expect(isBookingContactReady("Olena", true, false)).toBe(false);
  });
});

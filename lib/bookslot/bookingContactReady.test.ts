import { describe, expect, it } from "vitest";
import { isBookingContactReady } from "./bookingContactReady";

describe("isBookingContactReady", () => {
  it("allows booking with first name and valid phone, without last name", () => {
    expect(isBookingContactReady("Olena", true)).toBe(true);
    expect(isBookingContactReady("  Olena  ", true)).toBe(true);
  });

  it("blocks booking without a first name or a valid phone", () => {
    expect(isBookingContactReady("", true)).toBe(false);
    expect(isBookingContactReady("Olena", false)).toBe(false);
  });
});

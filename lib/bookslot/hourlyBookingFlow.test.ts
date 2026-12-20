import { describe, expect, it } from "vitest";
import { afterDurationPick, shouldFetchHourlyAvailability } from "./hourlyBookingFlow";

describe("shouldFetchHourlyAvailability", () => {
  it("is true for fixed services", () => {
    expect(shouldFetchHourlyAvailability(false, null)).toBe(true);
    expect(shouldFetchHourlyAvailability(false, 60)).toBe(true);
  });

  it("is false for hourly until a duration is chosen", () => {
    expect(shouldFetchHourlyAvailability(true, null)).toBe(false);
  });

  it("starts hourly bookings with no duration chosen", () => {
    const initialHourlyDuration: number | null = null;
    expect(shouldFetchHourlyAvailability(true, initialHourlyDuration)).toBe(false);
  });

  it("is true for hourly once a duration is chosen", () => {
    expect(shouldFetchHourlyAvailability(true, 90)).toBe(true);
  });
});

describe("afterDurationPick", () => {
  it("always advances to date and stores the picked minutes", () => {
    expect(afterDurationPick(120, null)).toEqual({
      durationMinutes: 120,
      nextStep: "date",
      clearSlots: true,
    });
  });

  it("clears slots when the length changes", () => {
    expect(afterDurationPick(90, 60).clearSlots).toBe(true);
  });

  it("does not clear slots when the same length is tapped again", () => {
    expect(afterDurationPick(90, 90)).toEqual({
      durationMinutes: 90,
      nextStep: "date",
      clearSlots: false,
    });
  });
});

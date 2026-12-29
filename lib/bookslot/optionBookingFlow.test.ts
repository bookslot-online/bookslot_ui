import { describe, expect, it } from "vitest";
import { afterOptionPick, shouldFetchChosenDurationAvailability } from "./optionBookingFlow";

const shortOpt = { id: "a", labelByLocale: { cs: "2" }, priceMinorUnits: 280000, durationMinutes: 90 };
const longOpt = { id: "b", labelByLocale: { cs: "5" }, priceMinorUnits: 440000, durationMinutes: 180 };
const sameTime = { id: "c", labelByLocale: { cs: "alt" }, priceMinorUnits: 300000, durationMinutes: 90 };

describe("shouldFetchChosenDurationAvailability", () => {
  it("is true for fixed services", () => {
    expect(shouldFetchChosenDurationAvailability(false, null)).toBe(true);
  });

  it("waits for a chosen duration on OPTIONS or HOURLY", () => {
    expect(shouldFetchChosenDurationAvailability(true, null)).toBe(false);
    expect(shouldFetchChosenDurationAvailability(true, 90)).toBe(true);
  });
});

describe("afterOptionPick", () => {
  it("advances to date and clears slots on first pick", () => {
    expect(afterOptionPick(shortOpt, null)).toEqual({
      optionId: "a",
      durationMinutes: 90,
      nextStep: "date",
      clearSlots: true,
    });
  });

  it("clears slots when duration changes", () => {
    expect(afterOptionPick(longOpt, shortOpt).clearSlots).toBe(true);
  });

  it("keeps slots when only the price changes", () => {
    expect(afterOptionPick(sameTime, shortOpt)).toEqual({
      optionId: "c",
      durationMinutes: 90,
      nextStep: "date",
      clearSlots: false,
    });
  });
});

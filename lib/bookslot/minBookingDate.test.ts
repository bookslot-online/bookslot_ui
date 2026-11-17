import { describe, expect, it } from "vitest";
import { maxBookingDateLocal, minBookingDateLocal } from "./minBookingDate";

describe("minBookingDateLocal", () => {
  it("formats today", () => {
    expect(minBookingDateLocal(new Date("2026-11-14T15:00:00"))).toBe("2026-11-14");
  });
});

describe("maxBookingDateLocal", () => {
  it("adds lead days to today", () => {
    expect(maxBookingDateLocal(14, new Date("2026-11-14T15:00:00"))).toBe("2026-11-28");
  });

  it("handles month rollover", () => {
    expect(maxBookingDateLocal(7, new Date("2026-01-28T12:00:00"))).toBe("2026-02-04");
  });
});
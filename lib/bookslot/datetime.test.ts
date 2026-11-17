import { describe, expect, it } from "vitest";
import { toReservationStartsAt } from "./datetime";

describe("toReservationStartsAt", () => {
  it("returns ISO string for valid date and time", () => {
    const iso = toReservationStartsAt("2026-06-15", "14:30");
    expect(iso).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  it("throws when date missing", () => {
    expect(() => toReservationStartsAt("", "14:30")).toThrow("date_and_time_required");
  });
});
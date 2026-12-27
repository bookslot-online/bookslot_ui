import { describe, expect, it } from "vitest";
import { clockHours, clockMinutes, formatClockTime, parseClockTime } from "./clockTime";

describe("parseClockTime", () => {
  it("reads HH:MM", () => {
    expect(parseClockTime("09:00")).toEqual({ hour: 9, minute: 0 });
    expect(parseClockTime("18:30")).toEqual({ hour: 18, minute: 30 });
  });

  it("rejects empty and invalid values", () => {
    expect(parseClockTime("")).toBeNull();
    expect(parseClockTime("25:00")).toBeNull();
    expect(parseClockTime("09")).toBeNull();
  });
});

describe("formatClockTime", () => {
  it("pads hour and minute to two digits", () => {
    expect(formatClockTime(9, 0)).toBe("09:00");
    expect(formatClockTime(18, 5)).toBe("18:05");
  });
});

describe("clockMinutes", () => {
  it("uses 15-minute steps for salon hours", () => {
    expect(clockMinutes()).toEqual([0, 15, 30, 45]);
  });

  it("keeps an existing off-step minute so saved hours are not lost", () => {
    expect(clockMinutes(10)).toEqual([0, 10, 15, 30, 45]);
  });
});

describe("clockHours", () => {
  it("covers a full day", () => {
    expect(clockHours()).toHaveLength(24);
    expect(clockHours()[0]).toBe(0);
    expect(clockHours()[23]).toBe(23);
  });
});

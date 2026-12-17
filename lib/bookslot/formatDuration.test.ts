import { describe, expect, it } from "vitest";
import {
  combineBufferMinutes,
  combineDuration,
  combineDurationExact,
  formatDurationForLocale,
  splitDuration,
} from "./formatDuration";

describe("formatDuration", () => {
  it("splits and combines hours with minutes", () => {
    expect(splitDuration(150)).toEqual({ hours: 2, minutes: 30 });
    expect(combineDuration(2, 30)).toBe(150);
    expect(combineDuration(0, 45)).toBe(45);
  });

  it("keeps a 15-minute floor", () => {
    expect(combineDuration(0, 0)).toBe(15);
  });

  it("combines buffer minutes allowing zero", () => {
    expect(combineBufferMinutes(0, 0)).toBe(0);
    expect(combineBufferMinutes(1, 0)).toBe(60);
    expect(combineBufferMinutes(13, 0)).toBe(12 * 60);
  });

  it("combines exact minutes without a floor", () => {
    expect(combineDurationExact(0, 0)).toBe(0);
    expect(combineDurationExact(0, 15)).toBe(15);
    expect(combineDurationExact(4, 0)).toBe(240);
  });

  it("formats Ukrainian hours and minutes", () => {
    expect(formatDurationForLocale(150, "uk")).toBe("2 год 30 хв");
    expect(formatDurationForLocale(60, "uk")).toBe("1 год");
    expect(formatDurationForLocale(45, "en")).toBe("45 min");
  });
});

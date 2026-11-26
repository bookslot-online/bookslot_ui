import { describe, expect, it } from "vitest";
import { combineDuration, formatDurationForLocale, splitDuration } from "./formatDuration";

describe("formatDuration", () => {
  it("splits and combines hours with minutes", () => {
    expect(splitDuration(150)).toEqual({ hours: 2, minutes: 30 });
    expect(combineDuration(2, 30)).toBe(150);
    expect(combineDuration(0, 45)).toBe(45);
  });

  it("keeps a 15-minute floor", () => {
    expect(combineDuration(0, 0)).toBe(15);
  });

  it("formats Ukrainian hours and minutes", () => {
    expect(formatDurationForLocale(150, "uk")).toBe("2 год 30 хв");
    expect(formatDurationForLocale(60, "uk")).toBe("1 год");
    expect(formatDurationForLocale(45, "en")).toBe("45 min");
  });
});

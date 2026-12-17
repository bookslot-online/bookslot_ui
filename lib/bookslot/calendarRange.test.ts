import { describe, expect, it } from "vitest";
import {
  blockHeightPx,
  calendarVisibleRange,
  defaultCalendarView,
  formatVisibleRangeLabel,
  localDayKey,
  shiftAnchor,
  startOfWeekMonday,
} from "./calendarRange";

describe("calendarRange", () => {
  it("builds a Monday-start week", () => {
    const monday = startOfWeekMonday(new Date(2026, 10, 18, 15));
    expect(monday.getDay()).toBe(1);
    expect(localDayKey(monday)).toBe("2026-11-16");
  });

  it("shifts month anchors by calendar month", () => {
    const next = shiftAnchor("month", new Date(2026, 0, 15), 1);
    expect(next.getMonth()).toBe(1);
  });

  it("exposes one day for day view and full month days for month view", () => {
    const day = calendarVisibleRange("day", new Date(2026, 10, 18));
    expect(day.days).toHaveLength(1);
    const month = calendarVisibleRange("month", new Date(2026, 10, 18));
    expect(month.days).toHaveLength(30);
  });

  it("sizes blocks from duration", () => {
    expect(blockHeightPx(60)).toBe(72);
    expect(blockHeightPx(undefined)).toBeGreaterThanOrEqual(28);
  });

  it("defaults phone calendars to day and desktop to week", () => {
    expect(defaultCalendarView(375)).toBe("day");
    expect(defaultCalendarView(767)).toBe("day");
    expect(defaultCalendarView(768)).toBe("week");
  });

  it("formats a same-month week as a compact span", () => {
    const week = calendarVisibleRange("week", new Date(2026, 10, 18));
    expect(formatVisibleRangeLabel("week", week, "en-US")).toBe("November 16–22, 2026");
  });
});

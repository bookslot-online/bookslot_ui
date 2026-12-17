import { describe, expect, it } from "vitest";
import {
  BOOKING_LEAD_DAY_OPTIONS,
  bookingLeadDayChoices,
  bookingLeadDaysLabel,
} from "./bookingLeadDays";

const copy = {
  bookingLeadDays1Week: "1 week",
  bookingLeadDays2Weeks: "2 weeks",
  bookingLeadDays3Weeks: "3 weeks",
  bookingLeadDays1Month: "1 month",
  bookingLeadDaysNDays: "{n} days",
};

describe("bookingLeadDayChoices", () => {
  it("keeps the week and month presets", () => {
    expect(bookingLeadDayChoices(14)).toEqual([...BOOKING_LEAD_DAY_OPTIONS]);
  });

  it("inserts a stored custom value", () => {
    expect(bookingLeadDayChoices(10)).toEqual([7, 10, 14, 21, 30]);
  });
});

describe("bookingLeadDaysLabel", () => {
  it("uses week and month copy for presets", () => {
    expect(bookingLeadDaysLabel(7, copy)).toBe("1 week");
    expect(bookingLeadDaysLabel(21, copy)).toBe("3 weeks");
    expect(bookingLeadDaysLabel(30, copy)).toBe("1 month");
  });

  it("falls back to day count", () => {
    expect(bookingLeadDaysLabel(10, copy)).toBe("10 days");
  });
});

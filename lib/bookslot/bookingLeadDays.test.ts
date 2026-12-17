import { describe, expect, it } from "vitest";
import {
  DEFAULT_BOOKING_LEAD_WEEKS,
  bookingLeadWeekUnit,
  daysFromBookingLeadWeeks,
  weeksFromBookingLeadDays,
} from "./bookingLeadDays";

describe("daysFromBookingLeadWeeks", () => {
  it("converts whole weeks to days", () => {
    expect(daysFromBookingLeadWeeks(1)).toBe(7);
    expect(daysFromBookingLeadWeeks(2)).toBe(14);
    expect(daysFromBookingLeadWeeks(8)).toBe(56);
  });

  it("clamps out of range values", () => {
    expect(daysFromBookingLeadWeeks(0)).toBe(7);
    expect(daysFromBookingLeadWeeks(12)).toBe(56);
  });
});

describe("weeksFromBookingLeadDays", () => {
  it("defaults missing values to two weeks", () => {
    expect(weeksFromBookingLeadDays(undefined)).toBe(DEFAULT_BOOKING_LEAD_WEEKS);
    expect(weeksFromBookingLeadDays(null)).toBe(DEFAULT_BOOKING_LEAD_WEEKS);
  });

  it("rounds stored day counts onto weeks", () => {
    expect(weeksFromBookingLeadDays(14)).toBe(2);
    expect(weeksFromBookingLeadDays(21)).toBe(3);
    expect(weeksFromBookingLeadDays(30)).toBe(4);
  });
});

describe("bookingLeadWeekUnit", () => {
  const uk = { one: "тиждень", few: "тижні", other: "тижнів" };
  const en = { one: "week", few: "weeks", other: "weeks" };

  it("uses Slavic few/many for Ukrainian", () => {
    expect(bookingLeadWeekUnit(1, "uk-UA", uk)).toBe("тиждень");
    expect(bookingLeadWeekUnit(2, "uk-UA", uk)).toBe("тижні");
    expect(bookingLeadWeekUnit(3, "uk-UA", uk)).toBe("тижні");
    expect(bookingLeadWeekUnit(5, "uk-UA", uk)).toBe("тижнів");
    expect(bookingLeadWeekUnit(8, "uk-UA", uk)).toBe("тижнів");
  });

  it("uses one/other for English", () => {
    expect(bookingLeadWeekUnit(1, "en", en)).toBe("week");
    expect(bookingLeadWeekUnit(2, "en", en)).toBe("weeks");
    expect(bookingLeadWeekUnit(8, "en", en)).toBe("weeks");
  });
});

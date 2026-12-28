import { describe, expect, it } from "vitest";
import {
  comparableMinorUnits,
  fillTemplate,
  peakWeekdayIndex,
  percentChange,
  serviceRevenueShares,
} from "./statisticsComparison";

describe("percentChange", () => {
  it("returns null when previous is zero", () => {
    expect(percentChange(10, 0)).toBeNull();
    expect(percentChange(0, 0)).toBeNull();
  });

  it("rounds relative change", () => {
    expect(percentChange(118, 100)).toBe(18);
    expect(percentChange(88, 100)).toBe(-12);
    expect(percentChange(100, 100)).toBe(0);
  });
});

describe("comparableMinorUnits", () => {
  it("compares a single matching currency", () => {
    expect(
      comparableMinorUnits(
        [{ currency: "UAH", confirmedRevenueMinor: 12000, confirmedCount: 4, averageTicketMinor: 3000 }],
        [{ currency: "UAH", confirmedRevenueMinor: 10000, confirmedCount: 5, averageTicketMinor: 2000 }],
        (row) => row.confirmedRevenueMinor,
      ),
    ).toEqual({ current: 12000, previous: 10000, currency: "UAH" });
  });

  it("is null when current mixes currencies or previous has no matching revenue", () => {
    expect(
      comparableMinorUnits(
        [
          { currency: "UAH", confirmedRevenueMinor: 1, confirmedCount: 1, averageTicketMinor: 1 },
          { currency: "EUR", confirmedRevenueMinor: 1, confirmedCount: 1, averageTicketMinor: 1 },
        ],
        [{ currency: "UAH", confirmedRevenueMinor: 10, confirmedCount: 1, averageTicketMinor: 10 }],
        (row) => row.confirmedRevenueMinor,
      ),
    ).toBeNull();
    expect(
      comparableMinorUnits(
        [{ currency: "UAH", confirmedRevenueMinor: 100, confirmedCount: 1, averageTicketMinor: 100 }],
        [{ currency: "EUR", confirmedRevenueMinor: 50, confirmedCount: 1, averageTicketMinor: 50 }],
        (row) => row.confirmedRevenueMinor,
      ),
    ).toBeNull();
  });
});

describe("peakWeekdayIndex", () => {
  it("returns the first max index, or null when all zero", () => {
    expect(peakWeekdayIndex([1, 0, 2, 1, 3, 0, 0])).toBe(4);
    expect(peakWeekdayIndex([0, 0, 0, 0, 0, 0, 0])).toBeNull();
  });
});

describe("serviceRevenueShares", () => {
  it("splits share of confirmed revenue and ignores other currencies in the total of each row", () => {
    const rows = serviceRevenueShares([
      { treatmentId: "t1", title: "Cut", confirmedCount: 2, confirmedRevenueMinor: 7500, currency: "UAH" },
      { treatmentId: "t2", title: "Color", confirmedCount: 1, confirmedRevenueMinor: 2500, currency: "UAH" },
    ]);
    expect(rows[0]).toMatchObject({ treatmentId: "t1", sharePercent: 75 });
    expect(rows[1]).toMatchObject({ treatmentId: "t2", sharePercent: 25 });
  });

  it("uses 0 share when there is no revenue", () => {
    expect(
      serviceRevenueShares([
        { treatmentId: "t1", title: "Cut", confirmedCount: 0, confirmedRevenueMinor: 0, currency: "UAH" },
      ])[0]?.sharePercent,
    ).toBe(0);
  });
});

describe("fillTemplate", () => {
  it("replaces named tokens", () => {
    expect(fillTemplate("{count} of {total} visits", { count: "3", total: "24" })).toBe("3 of 24 visits");
  });
});

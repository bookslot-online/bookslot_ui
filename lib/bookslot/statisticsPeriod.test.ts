import { describe, expect, it } from "vitest";
import {
  eachInclusiveYmd,
  formatStatisticsRangeLabel,
  isStatisticsRangeLegal,
  previousStatisticsRange,
  resolveStatisticsGrain,
  resolveStatisticsPeriod,
} from "./statisticsPeriod";

describe("resolveStatisticsPeriod", () => {
  const tz = "Europe/Kyiv";
  const now = new Date("2026-12-26T12:00:00Z");

  it("this_month is start of December to start of January in zone", () => {
    const r = resolveStatisticsPeriod("this_month", tz, now);
    expect(r.fromDate).toBe("2026-12-01");
    expect(r.toDate).toBe("2026-12-31");
    expect(r.to.getTime()).toBeGreaterThan(r.from.getTime());
  });

  it("custom treats toDate as inclusive last day", () => {
    const r = resolveStatisticsPeriod("custom", "UTC", now, {
      fromDate: "2026-01-01",
      toDate: "2026-01-02",
    });
    expect(r.from.toISOString()).toBe("2026-01-01T00:00:00.000Z");
    expect(r.to.toISOString()).toBe("2026-01-03T00:00:00.000Z");
    expect(r.fromDate).toBe("2026-01-01");
    expect(r.toDate).toBe("2026-01-02");
  });

  it("last_quarter from 26 Dec 2026 is Jul–Sep", () => {
    const r = resolveStatisticsPeriod("last_quarter", "UTC", now);
    expect(r.fromDate).toBe("2026-07-01");
    expect(r.toDate).toBe("2026-09-30");
  });

  it("custom with empty fromDate/toDate does not throw; isStatisticsRangeLegal false", () => {
    expect(() =>
      resolveStatisticsPeriod("custom", tz, now, { fromDate: "", toDate: "" }),
    ).not.toThrow();
    const r = resolveStatisticsPeriod("custom", tz, now, { fromDate: "", toDate: "" });
    expect(isStatisticsRangeLegal(r.from, r.to)).toBe(false);
  });
});

describe("resolveStatisticsGrain", () => {
  const tz = "UTC";
  const now = new Date("2026-12-26T12:00:00Z");

  it("month offset 0 and -1 match this_month and last_month", () => {
    const current = resolveStatisticsGrain("month", 0, tz, now);
    const previous = resolveStatisticsGrain("month", -1, tz, now);
    expect(current).toEqual(resolveStatisticsPeriod("this_month", tz, now));
    expect(previous).toEqual(resolveStatisticsPeriod("last_month", tz, now));
  });

  it("steps two months back from December 2026", () => {
    const r = resolveStatisticsGrain("month", -2, tz, now);
    expect(r.fromDate).toBe("2026-10-01");
    expect(r.toDate).toBe("2026-10-31");
  });

  it("quarter offset 0 and -1 match this_quarter and last_quarter", () => {
    expect(resolveStatisticsGrain("quarter", 0, tz, now)).toEqual(
      resolveStatisticsPeriod("this_quarter", tz, now),
    );
    expect(resolveStatisticsGrain("quarter", -1, tz, now)).toEqual(
      resolveStatisticsPeriod("last_quarter", tz, now),
    );
  });

  it("year offset 0 and -1 match this_year and last_year", () => {
    expect(resolveStatisticsGrain("year", 0, tz, now)).toEqual(resolveStatisticsPeriod("this_year", tz, now));
    expect(resolveStatisticsGrain("year", -1, tz, now)).toEqual(resolveStatisticsPeriod("last_year", tz, now));
  });
});

describe("formatStatisticsRangeLabel", () => {
  it("names month, quarter span, and year in the locale", () => {
    expect(
      formatStatisticsRangeLabel("month", { fromDate: "2026-12-01", toDate: "2026-12-31" }, "en"),
    ).toBe("December 2026");
    expect(
      formatStatisticsRangeLabel("quarter", { fromDate: "2026-10-01", toDate: "2026-12-31" }, "en"),
    ).toBe("Oct – Dec 2026");
    expect(
      formatStatisticsRangeLabel("year", { fromDate: "2026-01-01", toDate: "2026-12-31" }, "en"),
    ).toBe("2026");
  });
});

describe("eachInclusiveYmd", () => {
  it("lists local dates from inclusive from to exclusive to", () => {
    const days = eachInclusiveYmd(
      new Date("2026-12-01T00:00:00Z"),
      new Date("2027-01-01T00:00:00Z"),
      "UTC",
    );
    expect(days[0]).toBe("2026-12-01");
    expect(days.at(-1)).toBe("2026-12-31");
    expect(days).toHaveLength(31);
  });
});

describe("previousStatisticsRange", () => {
  const tz = "UTC";
  const now = new Date("2026-12-26T12:00:00Z");

  it("steps month grain back one month", () => {
    const current = resolveStatisticsGrain("month", 0, tz, now);
    const previous = previousStatisticsRange("month", 0, tz, now, current);
    expect(previous).toEqual(resolveStatisticsGrain("month", -1, tz, now));
    expect(previous.fromDate).toBe("2026-11-01");
    expect(previous.toDate).toBe("2026-11-30");
  });

  it("shifts a custom window by the same exclusive duration", () => {
    const current = resolveStatisticsPeriod("custom", tz, now, {
      fromDate: "2026-12-10",
      toDate: "2026-12-19",
    });
    const previous = previousStatisticsRange("custom", 0, tz, now, current, {
      fromDate: "2026-12-10",
      toDate: "2026-12-19",
    });
    expect(previous.from.toISOString()).toBe("2026-11-30T00:00:00.000Z");
    expect(previous.to.toISOString()).toBe("2026-12-10T00:00:00.000Z");
    expect(previous.fromDate).toBe("2026-11-30");
    expect(previous.toDate).toBe("2026-12-09");
  });
});

describe("isStatisticsRangeLegal", () => {
  it("rejects inverted and >366 days", () => {
    const from = new Date("2026-01-01T00:00:00Z");
    expect(isStatisticsRangeLegal(from, from)).toBe(false);
    expect(isStatisticsRangeLegal(from, new Date("2027-01-04T00:00:00Z"))).toBe(false);
    expect(isStatisticsRangeLegal(from, new Date("2026-01-02T00:00:00Z"))).toBe(true);
  });
});

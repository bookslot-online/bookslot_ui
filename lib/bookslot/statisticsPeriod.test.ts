import { describe, expect, it } from "vitest";
import { isStatisticsRangeLegal, resolveStatisticsPeriod } from "./statisticsPeriod";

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

describe("isStatisticsRangeLegal", () => {
  it("rejects inverted and >366 days", () => {
    const from = new Date("2026-01-01T00:00:00Z");
    expect(isStatisticsRangeLegal(from, from)).toBe(false);
    expect(isStatisticsRangeLegal(from, new Date("2027-01-04T00:00:00Z"))).toBe(false);
    expect(isStatisticsRangeLegal(from, new Date("2026-01-02T00:00:00Z"))).toBe(true);
  });
});

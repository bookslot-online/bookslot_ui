import { describe, expect, it, vi, beforeEach } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));
vi.mock("@/lib/api", () => ({ fetchJSON }));

import { fetchStatisticsExport, fetchStatisticsSummary, overlayKpis } from "./statisticsApi";
import type { StatisticsSummaryDto } from "./statisticsApi";

const summary: StatisticsSummaryDto = {
  from: "2026-12-01T00:00:00Z",
  to: "2027-01-01T00:00:00Z",
  timezone: "UTC",
  visitCount: 10,
  pendingCount: 2,
  confirmedCount: 5,
  cancelledCount: 2,
  noShowCount: 1,
  noShowPercent: 17,
  cancellationPercent: 25,
  revenueByCurrency: [
    { currency: "UAH", confirmedRevenueMinor: 10000, confirmedCount: 5, averageTicketMinor: 2000 },
  ],
  bookedMinutesConfirmed: 300,
  newPatronCount: 3,
  returningPatronCount: 2,
  byService: [],
  byWeekday: [0, 0, 0, 0, 0, 0, 0],
  byDay: [],
  byDayCurrency: "UAH",
};

describe("overlayKpis", () => {
  it("zeros revenue when status is PENDING", () => {
    const kpi = overlayKpis(summary, "PENDING");
    expect(kpi.visitCount).toBe(2);
    expect(kpi.pendingCount).toBe(2);
    expect(kpi.confirmedCount).toBe(0);
    expect(kpi.revenueByCurrency).toEqual([]);
    expect(kpi.bookedMinutesConfirmed).toBe(0);
    expect(kpi.newPatronCount).toBe(0);
  });

  it("keeps server percents and revenue for ALL", () => {
    const kpi = overlayKpis(summary, "ALL");
    expect(kpi.visitCount).toBe(10);
    expect(kpi.noShowPercent).toBe(17);
    expect(kpi.revenueByCurrency[0].confirmedRevenueMinor).toBe(10000);
  });

  it("keeps server percents and revenue for CONFIRMED", () => {
    const kpi = overlayKpis(summary, "CONFIRMED");
    expect(kpi.visitCount).toBe(5);
    expect(kpi.confirmedCount).toBe(5);
    expect(kpi.pendingCount).toBe(0);
    expect(kpi.noShowPercent).toBe(17);
    expect(kpi.cancellationPercent).toBe(25);
    expect(kpi.revenueByCurrency[0].confirmedRevenueMinor).toBe(10000);
    expect(kpi.bookedMinutesConfirmed).toBe(300);
    expect(kpi.newPatronCount).toBe(3);
  });

  it("zeros revenue and uses 100% cancellation for CANCELLED", () => {
    const kpi = overlayKpis(summary, "CANCELLED");
    expect(kpi.visitCount).toBe(2);
    expect(kpi.cancelledCount).toBe(2);
    expect(kpi.confirmedCount).toBe(0);
    expect(kpi.revenueByCurrency).toEqual([]);
    expect(kpi.cancellationPercent).toBe(100);
    expect(kpi.noShowPercent).toBe(0);
    expect(kpi.bookedMinutesConfirmed).toBe(0);
  });

  it("zeros revenue and uses 100% no-show for NO_SHOW", () => {
    const kpi = overlayKpis(summary, "NO_SHOW");
    expect(kpi.visitCount).toBe(1);
    expect(kpi.noShowCount).toBe(1);
    expect(kpi.confirmedCount).toBe(0);
    expect(kpi.revenueByCurrency).toEqual([]);
    expect(kpi.noShowPercent).toBe(100);
    expect(kpi.cancellationPercent).toBe(0);
    expect(kpi.returningPatronCount).toBe(0);
  });
});

describe("fetchStatisticsSummary", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue(summary);
  });

  it("calls admin statistics with workspace and range", async () => {
    await fetchStatisticsSummary("ws", "2026-12-01T00:00:00.000Z", "2027-01-01T00:00:00.000Z");
    const url = String(fetchJSON.mock.calls[0][0]);
    expect(url).toContain("/api/v1/bookslot/admin/statistics");
    expect(url).toContain("workspaceId=ws");
    expect(url).toContain("from=");
    expect(url).toContain("to=");
  });
});

describe("fetchStatisticsExport", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue([]);
  });

  it("omits status when filter is ALL", async () => {
    await fetchStatisticsExport("ws", "2026-12-01T00:00:00.000Z", "2027-01-01T00:00:00.000Z", "ALL");
    const url = String(fetchJSON.mock.calls[0][0]);
    expect(url).toContain("/api/v1/bookslot/admin/statistics/export");
    expect(url).toContain("workspaceId=ws");
    expect(url).not.toContain("status=");
  });

  it("adds status when filter is not ALL", async () => {
    await fetchStatisticsExport("ws", "2026-12-01T00:00:00.000Z", "2027-01-01T00:00:00.000Z", "PENDING");
    const url = String(fetchJSON.mock.calls[0][0]);
    expect(url).toContain("status=PENDING");
  });
});

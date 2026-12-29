import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("StatisticsCharts layout", () => {
  const src = readFileSync(
    new URL("../../components/admin/statistics/StatisticsCharts.tsx", import.meta.url),
    "utf8",
  );

  it("plots revenue and weekday occupancy, not a status pie", () => {
    expect(src).not.toMatch(/statusPieSlices/);
    expect(src).not.toMatch(/PieChart/);
    expect(src).toMatch(/timeSeriesChartPoints/);
    expect(src).toMatch(/dataKey=["']revenueMinor["']/);
    expect(src).toMatch(/WeekdayOccupancy/);
    expect(src).toMatch(/peakWeekday/);
    expect(src).toMatch(/cursor=\{false\}/);
  });

  it("spaces x-axis day labels evenly instead of crowding the start", () => {
    expect(src).not.toMatch(/interval=["']preserveStartEnd["']/);
    expect(src).toMatch(/interval=["']equidistantPreserveStart["']/);
  });
});

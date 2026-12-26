import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("StatisticsCharts layout", () => {
  const src = readFileSync(
    new URL("../../components/admin/statistics/StatisticsCharts.tsx", import.meta.url),
    "utf8",
  );

  it("keeps the pie card mounted and shares a row with weekday", () => {
    expect(src).toMatch(/statusPieSlices/);
    expect(src).toMatch(/isStatusPieEmpty/);
    expect(src).toMatch(/noReservations/);
    expect(src).toMatch(/timeSeriesChartPoints/);
    expect(src).toMatch(/cursor=\{false\}/);
    expect(src).not.toMatch(/dataKey=["']confirmedCount["']/);
    expect(src).not.toMatch(/weekdayChartTitle[\s\S]{0,200}md:col-span-2/);
  });
});

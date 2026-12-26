import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("StatisticsKpiBoard markup", () => {
  const src = readFileSync(
    new URL("../../components/admin/statistics/StatisticsKpiBoard.tsx", import.meta.url),
    "utf8",
  );

  it("uses a large hero grid and one compact secondary strip", () => {
    expect(src).toMatch(/text-2xl/);
    expect(src).toMatch(/lg:grid-cols-4/);
    expect(src).toMatch(/lg:grid-cols-6/);
    expect(src).toMatch(/visitsKpi/);
    expect(src).toMatch(/bookedMinutes/);
  });
});

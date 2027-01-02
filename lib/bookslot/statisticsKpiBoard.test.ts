import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("StatisticsKpiBoard markup", () => {
  const src = readFileSync(
    new URL("../../components/admin/statistics/StatisticsKpiBoard.tsx", import.meta.url),
    "utf8",
  );

  it("uses a large hero grid, deltas, and a compact holes strip", () => {
    expect(src).toMatch(/text-2xl/);
    expect(src).toMatch(/lg:grid-cols-4/);
    expect(src).toMatch(/item.detail/);
    expect(src).toMatch(/delta/);
    expect(src).toMatch(/periodLabel/);
    expect(src).toMatch(/rounded-full/);
    expect(src).toMatch(/ChevronDown/);
    expect(src).not.toMatch(/bookedMinutes/);
  });
});

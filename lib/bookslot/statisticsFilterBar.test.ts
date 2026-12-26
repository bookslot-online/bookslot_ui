import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("StatisticsFilterBar markup", () => {
  const src = readFileSync(
    new URL("../../components/admin/statistics/StatisticsFilterBar.tsx", import.meta.url),
    "utf8",
  );

  it("uses calendar-style grain pills, chevrons, and AppSelect", () => {
    expect(src).toMatch(/control-pill/);
    expect(src).toMatch(/ChevronLeft/);
    expect(src).toMatch(/ChevronRight/);
    expect(src).toMatch(/AppSelect/);
    expect(src).not.toMatch(/<select/);
    expect(src).toMatch(/GRAINS/);
    expect(src).toMatch(/w-full/);
  });
});

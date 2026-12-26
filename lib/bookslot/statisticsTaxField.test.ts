import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("StatisticsTaxPanel markup", () => {
  const src = readFileSync(
    new URL("../../components/admin/statistics/StatisticsTaxPanel.tsx", import.meta.url),
    "utf8",
  );

  it("does not use a native number spinner", () => {
    expect(src).not.toMatch(/type=["']number["']/);
    expect(src).toMatch(/type=["']text["']/);
    expect(src).toMatch(/inputMode=["']decimal["']/);
    expect(src).toMatch(/gap-3/);
    expect(src).toMatch(/taxPercentSuffix/);
    expect(src).toMatch(/btn-secondary/);
  });
});

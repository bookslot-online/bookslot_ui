import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("StatisticsFilterBar markup", () => {
  const src = readFileSync(
    new URL("../../components/admin/statistics/StatisticsFilterBar.tsx", import.meta.url),
    "utf8",
  );

  it("uses pills plus AppSelect, not native select", () => {
    expect(src).toMatch(/control-pill/);
    expect(src).toMatch(/AppSelect/);
    expect(src).not.toMatch(/<select/);
    expect(src).toMatch(/overflow-x-auto/);
  });
});

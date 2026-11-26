import { describe, expect, it } from "vitest";
import { localDayKey } from "./calendarRange";
import { monthGridMonday, parseLocalDayKey } from "./monthGrid";

describe("monthGridMonday", () => {
  it("pads November 2026 from Monday 26 Oct", () => {
    const cells = monthGridMonday(new Date(2026, 10, 1));
    expect(cells[0]?.key).toBe("2026-10-26");
    expect(cells.find((c) => c.key === "2026-11-01")?.inMonth).toBe(true);
    expect(cells.length % 7).toBe(0);
  });

  it("parses a local day key without UTC shift", () => {
    expect(localDayKey(parseLocalDayKey("2026-11-26"))).toBe("2026-11-26");
  });
});

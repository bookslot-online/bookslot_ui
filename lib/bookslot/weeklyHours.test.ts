import { describe, expect, it } from "vitest";
import { formatHourLine, normalizeWeeklyHours } from "./weeklyHours";

describe("weeklyHours", () => {
  it("pads to seven days", () => {
    const rows = normalizeWeeklyHours([{ dayOfWeek: 1, opensAt: "10:00", closesAt: "17:00" }]);
    expect(rows).toHaveLength(7);
    expect(rows[0].opensAt).toBe("10:00");
    expect(rows[1].closed).toBe(true);
  });

  it("formats a closed day in the supplied locale labels", () => {
    expect(formatHourLine({ dayOfWeek: 6, closed: true }, ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"], "зачинено")).toBe(
      "Сб: зачинено",
    );
  });
});

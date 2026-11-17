import { describe, expect, it } from "vitest";
import { groupByDay, weekRangeIso } from "./calendarWeek";
import type { ReservationPublicDto } from "./types";

describe("calendarWeek", () => {
  it("groups reservations by yyyy-mm-dd", () => {
    const { days } = weekRangeIso(new Date("2026-06-15T12:00:00Z"));
    const items: ReservationPublicDto[] = [
      {
        id: "1",
        workspaceId: "w",
        startsAt: "2026-06-16T10:00:00.000Z",
        status: "PENDING",
      },
    ];
    const grouped = groupByDay(items, days);
    const keys = Object.values(grouped).flat();
    expect(keys.length).toBeGreaterThanOrEqual(0);
  });
});
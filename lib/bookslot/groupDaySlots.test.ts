import { describe, expect, it } from "vitest";
import { groupDaySlotsByPeriod, slotPeriod } from "./groupDaySlots";

describe("slotPeriod", () => {
  it("groups by hour buckets", () => {
    expect(slotPeriod("09:00")).toBe("morning");
    expect(slotPeriod("11:45")).toBe("morning");
    expect(slotPeriod("12:00")).toBe("afternoon");
    expect(slotPeriod("16:30")).toBe("afternoon");
    expect(slotPeriod("17:00")).toBe("evening");
  });
});

describe("groupDaySlotsByPeriod", () => {
  it("omits empty periods and keeps order", () => {
    const slots = [
      { localTime: "09:00", startsAt: "a" },
      { localTime: "14:00", startsAt: "b" },
      { localTime: "18:00", startsAt: "c" },
    ];
    expect(groupDaySlotsByPeriod(slots).map((g) => g.period)).toEqual(["morning", "afternoon", "evening"]);
  });
});
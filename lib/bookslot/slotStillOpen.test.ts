import { describe, expect, it } from "vitest";
import { afterAvailabilityRefresh, slotStillOpen } from "./slotStillOpen";

const slots = {
  "2026-11-20": [{ startsAt: "2026-11-20T10:15:00Z" }, { startsAt: "2026-11-20T11:15:00Z" }],
};

describe("slotStillOpen", () => {
  it("is true only while that start is in the day's list", () => {
    expect(slotStillOpen(slots, "2026-11-20", "2026-11-20T11:15:00Z")).toBe(true);
    expect(slotStillOpen(slots, "2026-11-20", "2026-11-20T12:00:00Z")).toBe(false);
    expect(slotStillOpen({ "2026-11-20": [] }, "2026-11-20", "2026-11-20T11:15:00Z")).toBe(false);
  });
});

describe("afterAvailabilityRefresh", () => {
  it("keeps a still-open slot on the contact step", () => {
    expect(
      afterAvailabilityRefresh({
        slotsByDate: slots,
        date: "2026-11-20",
        startsAt: "2026-11-20T11:15:00Z",
        step: "contact",
      }),
    ).toEqual({ slotGone: false, bounceToTime: false });
  });

  it("sends the guest back when the chosen time disappeared", () => {
    expect(
      afterAvailabilityRefresh({
        slotsByDate: { "2026-11-20": [{ startsAt: "2026-11-20T10:15:00Z" }] },
        date: "2026-11-20",
        startsAt: "2026-11-20T11:15:00Z",
        step: "contact",
      }),
    ).toEqual({ slotGone: true, bounceToTime: true });
  });

  it("sends the guest back from questions when the chosen time disappeared", () => {
    expect(
      afterAvailabilityRefresh({
        slotsByDate: { "2026-11-20": [{ startsAt: "2026-11-20T10:15:00Z" }] },
        date: "2026-11-20",
        startsAt: "2026-11-20T11:15:00Z",
        step: "questions",
      }),
    ).toEqual({ slotGone: true, bounceToTime: true });
  });

  it("clears the selection on the time step without changing step", () => {
    expect(
      afterAvailabilityRefresh({
        slotsByDate: { "2026-11-20": [] },
        date: "2026-11-20",
        startsAt: "2026-11-20T11:15:00Z",
        step: "time",
      }),
    ).toEqual({ slotGone: true, bounceToTime: false });
  });

  it("ignores missing slots after confirmation", () => {
    expect(
      afterAvailabilityRefresh({
        slotsByDate: { "2026-11-20": [] },
        date: "2026-11-20",
        startsAt: "2026-11-20T11:15:00Z",
        step: "done",
      }),
    ).toEqual({ slotGone: false, bounceToTime: false });
  });
});

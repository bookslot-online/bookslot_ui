import { describe, expect, it } from "vitest";
import { nextCancelBookingAction } from "./cancelBookingAction";
import { CANCEL_BOOKING_ONLY_CLASS } from "./cancelBookingOnlyClass";

describe("nextCancelBookingAction", () => {
  it("keep closes the confirm without mutating the reservation", () => {
    expect(nextCancelBookingAction("keep", "PENDING")).toEqual({
      patchCancelled: false,
      deleteReservation: false,
    });
  });

  it("cancel only patches CANCELLED and leaves the event on the calendar", () => {
    expect(nextCancelBookingAction("cancel", "CONFIRMED")).toEqual({
      patchCancelled: true,
      deleteReservation: false,
    });
  });

  it("cancel and remove patches CANCELLED then deletes when still active", () => {
    expect(nextCancelBookingAction("cancelAndRemove", "PENDING")).toEqual({
      patchCancelled: true,
      deleteReservation: true,
    });
    expect(nextCancelBookingAction("cancelAndRemove", "BLOCKED")).toEqual({
      patchCancelled: true,
      deleteReservation: true,
    });
  });

  it("cancel and remove only deletes when already CANCELLED", () => {
    expect(nextCancelBookingAction("cancelAndRemove", "CANCELLED")).toEqual({
      patchCancelled: false,
      deleteReservation: true,
    });
  });
});

describe("CANCEL_BOOKING_ONLY_CLASS", () => {
  it("includes ghost button padding so the outline is a real hit area", () => {
    expect(CANCEL_BOOKING_ONLY_CLASS).toMatch(/\bbtn-ghost\b/);
    expect(CANCEL_BOOKING_ONLY_CLASS).toMatch(/\bmin-h-11\b/);
    expect(CANCEL_BOOKING_ONLY_CLASS).toMatch(/\bpx-4\b/);
  });
});

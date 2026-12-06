import { describe, expect, it } from "vitest";
import { nextCancelBookingAction } from "./cancelBookingAction";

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

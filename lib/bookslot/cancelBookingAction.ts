import type { ReservationPublicDto } from "./types";

export type CancelBookingChoice = "keep" | "cancel" | "cancelAndRemove";

export type CancelBookingNextAction = {
  patchCancelled: boolean;
  deleteReservation: boolean;
};

export function nextCancelBookingAction(
  choice: CancelBookingChoice,
  status: ReservationPublicDto["status"],
): CancelBookingNextAction {
  if (choice === "keep") {
    return { patchCancelled: false, deleteReservation: false };
  }
  if (choice === "cancel") {
    return { patchCancelled: true, deleteReservation: false };
  }
  return {
    patchCancelled: status !== "CANCELLED",
    deleteReservation: true,
  };
}

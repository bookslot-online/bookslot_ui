"use client";

import { useCallback, useEffect } from "react";
import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import type { AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBooking } from "./booking/BookingContext";
import { BookingSheet } from "./booking/BookingSheet";

export function SalonBookingMount({
  treatments,
  workspaceId,
  locale,
  copy,
  bookingLeadDays = 14,
}: {
  treatments: TreatmentPublicDto[];
  workspaceId: string;
  locale: AppLocale;
  copy: UiCopy;
  bookingLeadDays?: number;
}) {
  const { dialogRef, treatmentId, isOpen, sessionId, close } = useBooking();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, dialogRef]);

  const requestClose = useCallback(() => {
    close();
  }, [close]);

  return (
    <dialog
      ref={dialogRef}
      className="salon-dialog fixed inset-0 z-[100] m-0 h-full max-h-full w-full max-w-none border-0 bg-transparent p-0 md:flex md:items-center md:justify-center md:p-6"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      {isOpen ? (
        <BookingSheet
          key={sessionId}
          treatments={treatments}
          workspaceId={workspaceId}
          locale={locale}
          copy={copy}
          initialTreatmentId={treatmentId}
          bookingLeadDays={bookingLeadDays}
          onClose={requestClose}
        />
      ) : null}
    </dialog>
  );
}
"use client";

import { useCallback, useEffect } from "react";
import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import type { ServiceCatalogLayoutOptions } from "@/lib/bookslot/serviceCatalogLayout";
import type { AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBooking } from "./booking/BookingContext";
import { BookingSheet } from "./booking/BookingSheet";
import { useBookingDialogViewport } from "./booking/useBookingDialogViewport";

export function SalonBookingMount({
  treatments,
  workspaceId,
  locale,
  copy,
  bookingLeadDays = 14,
  defaultCurrency,
  serviceCatalogLayout,
  confirmBlockedHint,
}: {
  treatments: TreatmentPublicDto[];
  workspaceId: string;
  locale: AppLocale;
  copy: UiCopy;
  bookingLeadDays?: number;
  defaultCurrency?: string;
  serviceCatalogLayout?: ServiceCatalogLayoutOptions;
  confirmBlockedHint?: string;
}) {
  const { dialogRef, treatmentId, isOpen, sessionId, close, bookingsEnabled, bookingFlowEnabled } = useBooking();
  useBookingDialogViewport(dialogRef, isOpen);

  const requestClose = useCallback(() => {
    close();
  }, [close]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.setAttribute("closedby", "closerequest");
    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
        dialog.focus({ preventScroll: true });
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, dialogRef]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      requestClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, requestClose]);

  return (
    <dialog
      ref={dialogRef}
      className="salon-dialog z-[100] m-0 h-full max-h-full w-full max-w-none border-0 bg-transparent p-0 open:fixed open:inset-0 open:flex open:items-center open:justify-center open:md:p-6"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
    >
      {isOpen && bookingFlowEnabled ? (
        <BookingSheet
          key={sessionId}
          treatments={treatments}
          workspaceId={workspaceId}
          locale={locale}
          copy={copy}
          initialTreatmentId={treatmentId}
          bookingLeadDays={bookingLeadDays}
          defaultCurrency={defaultCurrency}
          serviceCatalogLayout={serviceCatalogLayout}
          onClose={requestClose}
          submitEnabled={bookingsEnabled}
          confirmBlockedHint={confirmBlockedHint}
        />
      ) : null}
    </dialog>
  );
}
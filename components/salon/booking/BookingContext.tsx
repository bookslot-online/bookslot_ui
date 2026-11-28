"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

export type BookingOpenOptions = { treatmentId?: string | null };

type BookingContextValue = {
  open: (options?: BookingOpenOptions) => void;
  close: () => void;
  isOpen: boolean;
  treatmentId: string | null;
  sessionId: number;
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  bookingsEnabled: boolean;
  /** Walk through the booking UI without submitting (unclaimed prospect sites). */
  bookingPreviewOnly: boolean;
  bookingFlowEnabled: boolean;
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({
  children,
  bookingsEnabled = true,
  bookingPreviewOnly = false,
}: {
  children: ReactNode;
  bookingsEnabled?: boolean;
  bookingPreviewOnly?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [treatmentId, setTreatmentId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState(0);

  const bookingFlowEnabled = bookingsEnabled || bookingPreviewOnly;

  const open = useCallback(
    (options?: BookingOpenOptions) => {
      if (!bookingFlowEnabled) return;
      setSessionId((n) => n + 1);
      setTreatmentId(options?.treatmentId ?? null);
      setIsOpen(true);
    },
    [bookingFlowEnabled],
  );

  const close = useCallback(() => {
    setIsOpen(false);
    setTreatmentId(null);
  }, []);

  const value = useMemo(
    () => ({
      open,
      close,
      isOpen,
      treatmentId,
      sessionId,
      dialogRef,
      bookingsEnabled,
      bookingPreviewOnly,
      bookingFlowEnabled,
    }),
    [open, close, isOpen, treatmentId, sessionId, bookingsEnabled, bookingPreviewOnly, bookingFlowEnabled],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}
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
};

const BookingContext = createContext<BookingContextValue | null>(null);

export function BookingProvider({
  children,
  bookingsEnabled = true,
}: {
  children: ReactNode;
  bookingsEnabled?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [treatmentId, setTreatmentId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState(0);

  const open = useCallback(
    (options?: BookingOpenOptions) => {
      if (!bookingsEnabled) return;
      setSessionId((n) => n + 1);
      setTreatmentId(options?.treatmentId ?? null);
      setIsOpen(true);
    },
    [bookingsEnabled],
  );

  const close = useCallback(() => {
    setIsOpen(false);
    setTreatmentId(null);
  }, []);

  const value = useMemo(
    () => ({ open, close, isOpen, treatmentId, sessionId, dialogRef, bookingsEnabled }),
    [open, close, isOpen, treatmentId, sessionId, bookingsEnabled],
  );

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking must be used within BookingProvider");
  return ctx;
}
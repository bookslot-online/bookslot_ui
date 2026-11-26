"use client";

import type { CSSProperties } from "react";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBooking } from "./booking/BookingContext";

export function SalonMobileBar({ copy }: { copy: UiCopy }) {
  const { open, isOpen } = useBooking();
  if (isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_90%,transparent)] p-4 backdrop-blur-xl md:hidden">
      <button
        type="button"
        className="btn-primary btn-primary--invite w-full"
        style={{ "--invite-delay": "0.4s" } as CSSProperties}
        onClick={() => open()}
      >
        {copy.scrollToBook}
      </button>
    </div>
  );
}

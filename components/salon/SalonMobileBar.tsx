"use client";

import type { AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBooking } from "./booking/BookingContext";
import { SalonProfileCluster } from "./SalonProfileCluster";

export function SalonMobileBar({
  copy,
  locale,
  setLocale,
  brandAccent,
  accent,
  onAccentChange,
}: {
  copy: UiCopy;
  locale: AppLocale;
  setLocale: (l: AppLocale) => void;
  brandAccent: string;
  accent: string;
  onAccentChange: (hex: string) => void;
}) {
  const { open, isOpen } = useBooking();
  if (isOpen) return null;

  return (
    <div className="salon-mobile-bar fixed inset-x-0 bottom-0 z-30 border-t border-[var(--surface-border)] bg-[var(--background)]/95 p-3 backdrop-blur-md md:hidden">
      <div className="salon-container flex max-w-none flex-col gap-2.5 px-0">
        <div className="flex items-center justify-between gap-2 min-[480px]:hidden">
          <SalonProfileCluster
            locale={locale}
            setLocale={setLocale}
            copy={copy}
            brandAccent={brandAccent}
            accent={accent}
            onAccentChange={(hex) => onAccentChange(hex)}
            className="min-w-0 flex-1"
          />
        </div>
        <button type="button" className="btn-primary focus-ring w-full" onClick={() => open()}>
          {copy.scrollToBook}
        </button>
      </div>
    </div>
  );
}
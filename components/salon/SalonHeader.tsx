"use client";

import type { CSSProperties } from "react";
import Link from "next/link";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { BookslotImage } from "@/components/public/BookslotImage";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { useBooking } from "./booking/BookingContext";

export function SalonHeader({
  title,
  logoUrl,
  copy,
  showAbout = true,
}: {
  title: string;
  logoUrl?: string | null;
  copy: UiCopy;
  showAbout?: boolean;
}) {
  const { open } = useBooking();

  return (
    <header className="salon-header sticky top-0 z-[80] overflow-visible">
      <div className="salon-container flex items-center justify-between gap-4 py-3.5">
        <Link href="#top" className="flex min-w-0 items-center gap-3">
          {logoUrl ? (
            <span className="salon-logo-ring relative size-9 overflow-hidden rounded-full">
              <BookslotImage src={logoUrl} alt="" sizes="36px" fit="contain" priority />
            </span>
          ) : (
            <span className="flex size-9 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-semibold leading-none text-[var(--accent-foreground)]">
              {title.charAt(0)}
            </span>
          )}
          <span className="truncate text-base font-semibold tracking-tight">{title}</span>
        </Link>

        <nav
          className="hidden items-center gap-8 text-sm font-medium md:flex"
          aria-label={copy.ariaSections}
          suppressHydrationWarning
        >
          <a href="#services" className="salon-nav-link">
            {copy.services}
          </a>
          {showAbout ? (
            <a href="#about" className="salon-nav-link">
              {copy.about}
            </a>
          ) : null}
          <a href="#contact" className="salon-nav-link">
            {copy.contact}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <AccountMenu showGuestAuth={false} />
          <button
            type="button"
            className="btn-primary btn-primary--invite hidden sm:inline-flex"
            style={{ "--invite-delay": "0.8s" } as CSSProperties}
            onClick={() => open()}
          >
            {copy.scrollToBook}
          </button>
        </div>
      </div>
    </header>
  );
}

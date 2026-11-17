"use client";

import Image from "next/image";
import Link from "next/link";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import type { AppLocale } from "@/lib/i18n/locales";
import { useBooking } from "./booking/BookingContext";
import { SalonProfileCluster } from "./SalonProfileCluster";

export function SalonHeader({
  title,
  logoUrl,
  locale,
  setLocale,
  copy,
  brandAccent,
  accent,
  onAccentChange,
}: {
  title: string;
  logoUrl?: string | null;
  locale: AppLocale;
  setLocale: (l: AppLocale) => void;
  copy: UiCopy;
  brandAccent: string;
  accent: string;
  onAccentChange: (hex: string) => void;
}) {
  const { open } = useBooking();

  return (
    <header className="salon-header sticky top-0 z-40">
      <div className="salon-container flex h-[3.25rem] items-center justify-between gap-3 md:h-16">
        <Link href="#top" className="flex min-w-0 items-center gap-3">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt=""
              width={40}
              height={40}
              className="salon-logo-ring h-10 w-10 rounded-xl object-cover"
            />
          ) : (
            <span className="salon-logo-ring flex h-10 w-10 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_22%,var(--surface))] text-sm font-bold text-[var(--accent)]">
              {title.charAt(0)}
            </span>
          )}
          <span className="truncate text-sm font-semibold tracking-tight md:text-base">{title}</span>
        </Link>

        <nav className="hidden items-center gap-8 text-[0.8125rem] font-medium md:flex" aria-label={copy.ariaSections}>
          <a href="#services" className="salon-nav-link">
            {copy.services}
          </a>
          <a href="#about" className="salon-nav-link">
            {copy.about}
          </a>
          <a href="#gallery" className="salon-nav-link">
            {copy.gallery}
          </a>
          <a href="#contact" className="salon-nav-link">
            {copy.contact}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" className="btn-primary hidden px-4 py-2 text-sm sm:inline-flex" onClick={() => open()}>
            {copy.scrollToBook}
          </button>
          <SalonProfileCluster
            locale={locale}
            setLocale={setLocale}
            copy={copy}
            brandAccent={brandAccent}
            accent={accent}
            onAccentChange={(hex) => onAccentChange(hex)}
            className="hidden min-[480px]:inline-flex"
          />
        </div>
      </div>
    </header>
  );
}
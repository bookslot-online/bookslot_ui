"use client";

import Link from "next/link";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { SalonBrandMark } from "@/components/salon/SalonBrandMark";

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
  return (
    <header className="salon-header sticky top-0 z-[80] overflow-visible">
      <div className="salon-container flex items-center justify-between gap-4 py-3.5">
        <Link href="#top" className="flex min-w-0 items-center gap-3">
          <SalonBrandMark title={title} logoUrl={logoUrl} priority />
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
        </div>
      </div>
    </header>
  );
}

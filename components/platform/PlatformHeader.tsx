"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import Link from "next/link";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { platformStrings } from "@/lib/i18n/platform-strings";
import "./brand.css";

const TAB_ICON = "/brand/bookslot-mark.png?v=5";

export function BrandTabIcon() {
  useEffect(() => {
    for (const el of document.querySelectorAll<HTMLLinkElement>("link[rel='icon'], link[rel='apple-touch-icon']")) {
      const current = el.getAttribute("href") ?? "";
      if (current.startsWith("/salon/")) continue;
      el.setAttribute("href", TAB_ICON);
      el.removeAttribute("media");
    }
  }, []);
  return null;
}

export function BrandMark({ className = "size-9" }: { className?: string }) {
  return <span aria-hidden className={`brand-mark ${className}`} />;
}

export function BrandLockup({ className = "h-9" }: { className?: string }) {
  return <span aria-hidden className={`brand-lockup ${className}`} />;
}

export function PlatformWordmark({ label, className = "h-9" }: { label: string; className?: string }) {
  return (
    <Link href="/" aria-label={label} className="focus-ring inline-flex items-center rounded-lg">
      <BrandLockup className={className} />
    </Link>
  );
}

export function PlatformHeader({ actions }: { actions?: ReactNode }) {
  const { locale } = useAppLocale();
  const copy = platformStrings(locale);

  return (
    <header className="sticky top-0 z-[80] overflow-visible bg-[color-mix(in_srgb,var(--background)_82%,transparent)] backdrop-blur-xl">
      <div className="mx-auto flex max-w-[70rem] items-center justify-between gap-4 px-4 py-4 md:px-8">
        <PlatformWordmark label={copy.brandLabel} />
        <div className="flex items-center gap-2">
          <AccountMenu />
          {actions}
        </div>
      </div>
    </header>
  );
}

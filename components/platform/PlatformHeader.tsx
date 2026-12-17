"use client";

import type { ReactNode } from "react";
import { useEffect } from "react";
import Link from "next/link";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { platformAppleIconHref, platformIcoHref, platformIconHref } from "@/lib/bookslot/salonTab";
import { platformStrings } from "@/lib/i18n/platform-strings";
import "./brand.css";

function upsertIcon(rel: string, href: string, type: string, sizes: string) {
  const current = [...document.querySelectorAll<HTMLLinkElement>(`link[rel='${rel}']`)];
  const keep = current.find((el) => el.getAttribute("href") === href && el.getAttribute("type") === type);
  for (const el of current) {
    if (el !== keep) el.remove();
  }
  if (keep) {
    if (keep.getAttribute("sizes") !== sizes) keep.setAttribute("sizes", sizes);
    return;
  }
  const link = document.createElement("link");
  link.rel = rel;
  link.type = type;
  link.setAttribute("href", href);
  link.setAttribute("sizes", sizes);
  document.head.appendChild(link);
}

/** Admin chrome always shows the Bookslot mark, even on a salon host. */
export function BrandTabIcon() {
  useEffect(() => {
    const png = platformIconHref();
    const ico = platformIcoHref();
    const apple = platformAppleIconHref();
    const apply = () => {
      upsertIcon("icon", png, "image/png", "64x64");
      upsertIcon("shortcut icon", ico, "image/x-icon", "32x32");
      upsertIcon("apple-touch-icon", apple, "image/png", "180x180");
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true });
    return () => observer.disconnect();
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

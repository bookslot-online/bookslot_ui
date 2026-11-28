"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { BrandLockup, BrandMark } from "@/components/platform/PlatformHeader";
import { platformApexUrl } from "@/lib/bookslot/platformOrigin";
import { platformSitesNavActive } from "@/lib/bookslot/platformSiteQueue";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = platformStrings(locale);
  const claim = platformClaimStrings(locale);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const wordmarkHref = origin ? platformApexUrl(origin) : "/";
  const sitesHref = "/admin/platform/sites";
  const sitesActive = platformSitesNavActive(pathname);

  return (
    <div className="flex min-h-screen">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 top-[57px] z-[85] bg-[color-mix(in_srgb,var(--foreground)_28%,transparent)] md:hidden"
          aria-label={t.common.cancel}
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        className={`glass-panel z-[90] w-64 shrink-0 flex-col overflow-hidden border-r md:sticky md:top-0 md:flex md:h-dvh md:self-start ${
          open ? "fixed inset-y-0 left-0 flex" : "hidden"
        }`}
      >
        <nav className="flex flex-col gap-6 p-5">
          <Link href={wordmarkHref} className="mb-2 flex items-center gap-2 rounded-lg px-1 outline-none focus-ring">
            <BrandMark className="size-9" />
            <div>
              <p className="text-sm font-semibold tracking-tight">{copy.brandLabel}</p>
              <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">{claim.listTitle}</p>
            </div>
          </Link>
          <ul className="space-y-0.5">
            <li>
              <Link
                href={sitesHref}
                className="admin-nav-link focus-ring"
                data-active={sitesActive ? "true" : "false"}
                onClick={() => setOpen(false)}
              >
                {claim.listTitle}
              </Link>
            </li>
          </ul>
        </nav>
      </aside>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="glass-panel sticky top-0 z-[95] flex items-center justify-between gap-3 overflow-visible border-0 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? t.common.cancel : copy.brandLabel}
              className="btn-ghost focus-ring p-2 md:!hidden"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link href={wordmarkHref} className="focus-ring inline-flex items-center rounded-lg md:!hidden">
              <BrandLockup className="h-8" />
            </Link>
          </div>
          <AccountMenu />
        </header>
        <main className="flex-1 bg-[color-mix(in_srgb,var(--background)_94%,var(--accent))] p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

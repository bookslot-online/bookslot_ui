"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { mobileNavOpenAfterPathnameChange } from "@/lib/admin/adminChromeNav";
import { shouldUseDocumentNavigation } from "@/lib/admin/adminDocumentNav";
import { AdminSidebarAppearance } from "@/components/admin/AdminSidebarAppearance";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { BrandMark } from "@/components/platform/PlatformHeader";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { platformApexUrl } from "@/lib/bookslot/platformOrigin";
import { platformSitesNavActive } from "@/lib/bookslot/platformSiteQueue";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = platformStrings(locale);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const mobileNavPathRef = useRef(pathname);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    const onViewport = () => {
      if (media.matches) setMobileNavOpen(false);
    };
    media.addEventListener("change", onViewport);
    return () => media.removeEventListener("change", onViewport);
  }, []);

  useEffect(() => {
    const from = mobileNavPathRef.current;
    mobileNavPathRef.current = pathname;
    if (!mobileNavOpenAfterPathnameChange(from, pathname)) {
      setMobileNavOpen(false);
    }
  }, [pathname]);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const wordmarkHref = origin ? platformApexUrl(origin) : "/";
  const sitesHref = "/admin/platform/sites";
  const sitesActive = platformSitesNavActive(pathname);

  return (
    <div className="flex min-h-screen">
      {mobileNavOpen ? (
        <button
          type="button"
          className="fixed inset-0 top-[57px] z-[85] bg-[color-mix(in_srgb,var(--foreground)_28%,transparent)] md:hidden"
          aria-label={t.common.cancel}
          onClick={() => setMobileNavOpen(false)}
        />
      ) : null}
      <aside
        id="platform-sidebar"
        className={`glass-panel isolate z-[90] w-64 shrink-0 flex-col overflow-hidden border-r ${
          mobileNavOpen
            ? "flex fixed inset-y-0 left-0 md:sticky md:top-0 md:h-dvh md:self-start"
            : "hidden md:flex md:sticky md:top-0 md:h-dvh md:self-start"
        }`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <nav className="flex flex-col gap-6 p-5">
            {shouldUseDocumentNavigation(wordmarkHref) ||
            wordmarkHref.startsWith("http://") ||
            wordmarkHref.startsWith("https://") ? (
              <a href={wordmarkHref} className="mb-2 flex items-center gap-2 rounded-lg px-1 outline-none focus-ring">
                <BrandMark className="size-9" />
                <div>
                  <p className="text-sm font-semibold tracking-tight">{copy.brandLabel}</p>
                  <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                    {copy.menuSuperAdminOnly}
                  </p>
                </div>
              </a>
            ) : (
              <Link href={wordmarkHref} className="mb-2 flex items-center gap-2 rounded-lg px-1 outline-none focus-ring">
                <BrandMark className="size-9" />
                <div>
                  <p className="text-sm font-semibold tracking-tight">{copy.brandLabel}</p>
                  <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">
                    {copy.menuSuperAdminOnly}
                  </p>
                </div>
              </Link>
            )}
            <ul className="space-y-0.5">
              <li>
                {shouldUseDocumentNavigation(sitesHref) ? (
                  <a
                    href={sitesHref}
                    className="admin-nav-link focus-ring"
                    data-active={sitesActive ? "true" : "false"}
                  >
                    {copy.menuSuperAdminOnly}
                  </a>
                ) : (
                  <Link
                    href={sitesHref}
                    className="admin-nav-link focus-ring"
                    data-active={sitesActive ? "true" : "false"}
                  >
                    {copy.menuSuperAdminOnly}
                  </Link>
                )}
              </li>
            </ul>
          </nav>
        </div>
        <AdminSidebarAppearance />
      </aside>
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="admin-app-header glass-panel sticky top-0 z-[95] flex items-center justify-between gap-3 overflow-hidden border-0 px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={mobileNavOpen}
              aria-controls="platform-sidebar"
              aria-label={mobileNavOpen ? t.common.cancel : copy.brandLabel}
              className="btn-ghost focus-ring relative z-[100] p-2 md:hidden"
              onClick={() => setMobileNavOpen((value) => !value)}
            >
              {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          <AccountMenu />
        </header>
        <main className="flex-1 bg-[color-mix(in_srgb,var(--background)_94%,var(--accent))] p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

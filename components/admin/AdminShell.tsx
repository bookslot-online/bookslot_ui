"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, Menu, Sparkles, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { adminNav } from "@/lib/i18n/adminNav";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { getFullAuthToken } from "@/lib/auth/authSession";
import { readHostLabelFromToken, readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
import { hostStorefrontAbsoluteUrl } from "@/lib/bookslot/demoSalonUrl";
import { fetchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import { AccountMenu } from "@/components/platform/AccountMenu";

function subscribeAuth(onStoreChange: () => void) {
  window.addEventListener("auth:changed", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("auth:changed", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function ChromeLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (href.startsWith("http://") || href.startsWith("https://")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [fetchedHostLabel, setFetchedHostLabel] = useState<string | null>(null);
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = platformStrings(locale);
  const navItems = adminNav(locale);
  const groups = [...new Set(navItems.map((i) => i.group))];
  const token = useSyncExternalStore(subscribeAuth, getFullAuthToken, () => null);
  const workspaceId = readWorkspaceIdFromToken(token);
  const hostLabel = fetchedHostLabel ?? readHostLabelFromToken(token);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const siteUrl = hostStorefrontAbsoluteUrl(hostLabel, origin, process.env.NODE_ENV ?? "development");

  useEffect(() => {
    if (!workspaceId) {
      router.replace("/onboarding");
    }
  }, [router, workspaceId]);

  useEffect(() => {
    if (!workspaceId) return;
    let cancelled = false;
    fetchAdminWorkspace(workspaceId)
      .then((w) => {
        if (!cancelled && w.hostLabel) setFetchedHostLabel(w.hostLabel);
      })
      .catch(() => {
        /* keep JWT-derived label */
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId]);

  const wordmarkHref = siteUrl || "/";

  const nav = (
    <nav className="flex flex-col gap-6 p-5">
      <div className="mb-2 hidden items-center gap-2 px-1 md:flex">
        <ChromeLink href={wordmarkHref} className="flex items-center gap-2 rounded-lg outline-none focus-ring">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-[var(--accent)]">
            <Sparkles size={18} />
          </span>
          <div>
            <p className="text-sm font-semibold tracking-tight">{copy.brandLabel}</p>
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">{t.common.adminTitle}</p>
          </div>
        </ChromeLink>
      </div>
      {groups.map((group) => (
        <div key={group}>
          <p className="section-label mb-2 px-1">{group}</p>
          <ul className="space-y-0.5">
            {navItems.filter((i) => i.group === group).map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    data-active={active ? "true" : "false"}
                    className="admin-nav-link focus-ring"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const chromeActions = (
    <div className="flex items-center gap-2">
      {siteUrl ? (
        <a
          href={siteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost focus-ring inline-flex items-center gap-1.5 px-3 py-2 text-sm"
        >
          <ExternalLink className="size-4" strokeWidth={1.7} aria-hidden />
          <span className="hidden sm:inline">{copy.menuViewSite}</span>
        </a>
      ) : null}
      <AccountMenu />
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="glass-panel hidden w-64 shrink-0 border-r md:block">{nav}</aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="glass-panel flex items-center justify-between gap-3 border-b px-4 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Menu"
              className="btn-ghost focus-ring p-2 md:hidden"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <ChromeLink href={wordmarkHref} className="font-semibold tracking-tight md:hidden">
              {copy.brandLabel}
            </ChromeLink>
          </div>
          {chromeActions}
        </header>
        {open && <aside className="glass-panel border-b md:hidden">{nav}</aside>}
        <main className="flex-1 bg-[color-mix(in_srgb,var(--background)_94%,var(--accent))] p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ExternalLink, Menu, X } from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useHydrated } from "@/lib/hydration/useHydrated";
import { adminNav } from "@/lib/i18n/adminNav";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { peekStoredAuthToken } from "@/lib/auth/authSession";
import { currentAdminWorkspaceId, hasPinnedSupportWorkspace, resolveCurrentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import {
  isPhoneSetupComplete,
  isPhoneSetupPath,
  readPhoneSetupSkipped,
  shouldAutoOpenPhoneSetup,
} from "@/lib/bookslot/phoneSetup";
import { isStandaloneDisplay } from "@/lib/bookslot/webPush";
import { ensureAdminPushSubscription } from "@/lib/bookslot/webPushClient";
import { readHostLabelFromToken, readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
import { clearSupportWorkspaceId } from "@/lib/bookslot/platformSupportWorkspace";
import { hostStorefrontAbsoluteUrl } from "@/lib/bookslot/demoSalonUrl";
import { platformApexUrl } from "@/lib/bookslot/platformOrigin";
import { fetchAdminBilling, type BookslotBillingDto } from "@/lib/bookslot/billingApi";
import { fetchAdminWorkspace } from "@/lib/bookslot/workspaceAdminApi";
import { persistAdminInterfaceLocale } from "@/lib/users/meApi";
import { BillingBanner } from "@/components/admin/BillingBanner";
import { PushEnableStrip } from "@/components/admin/PushEnableStrip";
import { SupportStudioBanner } from "@/components/admin/SupportStudioBanner";
import { AdminSidebarAppearance } from "@/components/admin/AdminSidebarAppearance";
import { AccountMenu } from "@/components/platform/AccountMenu";
import { BrandLockup, BrandMark } from "@/components/platform/PlatformHeader";
import { shouldRedirectAdminToOnboarding, shouldRedirectPlatformAdminToSites } from "@/lib/admin/adminGate";
import { hasPlatformAdminAccess } from "@/lib/auth/jwtRoles";
import { PlatformShell } from "@/components/platform/PlatformShell";
import { platformClaimStrings } from "@/lib/i18n/platform-claim-strings";
import {
  clearSalonBrandThemeVars,
  publishSalonBrandThemeVars,
  salonThemeStyle,
  subscribeWorkspaceAccent,
  workspaceBrandColors,
  type SalonBrandColors,
} from "@/lib/theme/salonAccent";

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
  const searchParams = useSearchParams();
  const routerSearch = searchParams.toString();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    setOpen(media.matches);
    const onViewport = () => {
      if (!media.matches) setOpen(false);
    };
    media.addEventListener("change", onViewport);
    return () => media.removeEventListener("change", onViewport);
  }, []);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; url?: string } | null;
      if (!data?.type) return;
      if (data.type === "bookslot:push-resubscribe") {
        const id = currentAdminWorkspaceId();
        if (id) void ensureAdminPushSubscription(id);
        return;
      }
      if (data.type !== "bookslot:open" || typeof data.url !== "string") return;
      try {
        const next = new URL(data.url, window.location.origin);
        if (next.origin !== window.location.origin) return;
        router.push(`${next.pathname}${next.search}${next.hash}`);
      } catch {
        window.location.assign(data.url);
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [router]);
  const [fetchedHostLabel, setFetchedHostLabel] = useState<string | null>(null);
  const [workspacePublished, setWorkspacePublished] = useState(true);
  const [workspaceKnown, setWorkspaceKnown] = useState(false);
  const [billing, setBilling] = useState<BookslotBillingDto | null>(null);
  const [brandColors, setBrandColors] = useState<SalonBrandColors>(() => workspaceBrandColors());
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const copy = platformStrings(locale);
  const navItems = adminNav(locale);
  const groups = [...new Set(navItems.map((i) => i.group))];
  const token = useSyncExternalStore(subscribeAuth, peekStoredAuthToken, () => null);

  useEffect(() => {
    if (!token) return;
    void persistAdminInterfaceLocale(locale).catch(() => undefined);
  }, [locale, token]);

  const mounted = useHydrated();
  const platformAdmin = hasPlatformAdminAccess(mounted ? token : null);
  const supportOpts = {
    isPlatformAdmin: platformAdmin,
    search: routerSearch
      ? `?${routerSearch}`
      : typeof window === "undefined" || !mounted
        ? ""
        : window.location.search,
    storage: typeof window === "undefined" || !mounted ? null : window.sessionStorage,
  };
  const workspaceId = resolveCurrentAdminWorkspaceId({
    jwtWorkspaceId: readWorkspaceIdFromToken(mounted ? token : null) ?? "",
    ...supportOpts,
  });
  const supportPinned = hasPinnedSupportWorkspace(supportOpts);
  const platformRoute = pathname.startsWith("/admin/platform");
  const claimCopy = platformClaimStrings(locale);
  const hostLabel = fetchedHostLabel ?? readHostLabelFromToken(mounted ? token : null);
  const origin = mounted && typeof window !== "undefined" ? window.location.origin : "";
  const siteUrl = mounted
    ? hostStorefrontAbsoluteUrl(hostLabel, origin, process.env.NODE_ENV ?? "development")
    : null;

  useEffect(() => {
    if (
      !platformAdmin &&
      shouldRedirectAdminToOnboarding(mounted, workspaceId, Boolean(token), platformAdmin)
    ) {
      router.replace("/onboarding");
      return;
    }
    if (
      shouldRedirectPlatformAdminToSites({
        hydrated: mounted,
        isPlatformAdmin: platformAdmin,
        workspaceId,
        platformRoute,
        search: supportOpts.search,
      })
    ) {
      router.replace("/admin/platform/sites");
    }
  }, [mounted, router, token, workspaceId, platformAdmin, platformRoute, supportOpts.search]);

  useEffect(() => {
    if (!workspaceId) return;
    if (typeof Notification === "undefined" || Notification.permission !== "granted") return;
    void ensureAdminPushSubscription(workspaceId);
    const onVisible = () => {
      if (document.visibilityState === "visible") void ensureAdminPushSubscription(workspaceId);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [workspaceId]);

  useEffect(() => {
    if (!workspaceId) {
      setWorkspaceKnown(false);
      setWorkspacePublished(false);
      return;
    }
    setWorkspaceKnown(false);
    setWorkspacePublished(false);
    let cancelled = false;
    fetchAdminWorkspace(workspaceId)
      .then((w) => {
        if (cancelled) return;
        if (w.hostLabel) setFetchedHostLabel(w.hostLabel);
        setBrandColors(workspaceBrandColors(w));
        setWorkspacePublished(Boolean(w.published));
        setWorkspaceKnown(true);
      })
      .catch(() => {
        if (cancelled) return;
        setWorkspaceKnown(true);
        /* keep JWT-derived label */
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId, pathname]);

  useEffect(() => {
    if (!mounted || platformRoute) return;
    if (isPhoneSetupPath(pathname)) return;
    const skipped = readPhoneSetupSkipped(window.localStorage);
    const permission =
      typeof Notification === "undefined" ? "unsupported" : Notification.permission;
    const setupComplete = isPhoneSetupComplete({
      standalone: isStandaloneDisplay(),
      permission,
    });
    if (
      shouldAutoOpenPhoneSetup({
        pathname,
        skipped,
        setupComplete,
        workspacePublished,
        workspaceKnown,
        platformRoute,
        supportPinned,
        workspaceId,
      })
    ) {
      router.replace("/admin/phone-setup");
    }
  }, [
    mounted,
    pathname,
    platformRoute,
    supportPinned,
    workspaceId,
    workspaceKnown,
    workspacePublished,
    router,
  ]);

  useEffect(() => subscribeWorkspaceAccent(setBrandColors), []);

  useEffect(() => {
    if (platformRoute) return;
    const root = document.documentElement;
    publishSalonBrandThemeVars(brandColors, root);
    return () => clearSalonBrandThemeVars(root);
  }, [brandColors, platformRoute]);

  useEffect(() => {
    if (!workspaceId) return;
    let cancelled = false;
    void fetchAdminBilling()
      .then((dto) => {
        if (!cancelled) setBilling(dto);
      })
      .catch(() => {
        /* banner stays hidden */
      });
    return () => {
      cancelled = true;
    };
  }, [workspaceId, pathname]);

  if (platformRoute) {
    return <PlatformShell>{children}</PlatformShell>;
  }

  const wordmarkHref = mounted && origin ? platformApexUrl(origin) : "/";
  const currentPage = navItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  const nav = (
    <nav className="flex flex-col gap-6 p-5">
      <div className="mb-2 flex items-center gap-2 px-1">
        <ChromeLink href={wordmarkHref} className="flex items-center gap-2 rounded-lg outline-none focus-ring">
          <BrandMark className="size-9" />
          <div>
            <p className="text-base font-semibold tracking-tight">{copy.brandLabel}</p>
            <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">{t.common.adminTitle}</p>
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
                    onClick={() => {
                      if (window.matchMedia("(max-width: 767px)").matches) setOpen(false);
                    }}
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
    <div className="admin-app salon-brand-themed flex min-h-screen" style={salonThemeStyle(brandColors)}>
      {open ? (
        <button
          type="button"
          className="fixed inset-0 top-14 z-[85] bg-[color-mix(in_srgb,var(--foreground)_28%,transparent)] md:hidden"
          aria-label={t.common.cancel}
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        id="admin-sidebar"
        className={`admin-sidebar glass-panel-strong z-[90] w-64 shrink-0 flex-col overflow-hidden border-r ${
          open
            ? "flex fixed top-14 bottom-0 left-0 md:sticky md:top-0 md:h-dvh md:self-start"
            : "!hidden"
        }`}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{nav}</div>
        <AdminSidebarAppearance />
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="admin-app-header glass-panel sticky top-0 z-[95] flex min-h-14 items-center justify-between gap-3 overflow-visible border-0 px-3 py-2 md:px-4 md:py-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              aria-label={open ? t.common.cancel : copy.brandLabel}
              aria-expanded={open}
              aria-controls="admin-sidebar"
              className="btn-ghost focus-ring relative z-[100] grid size-11 shrink-0 place-items-center p-0"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={22} /> : <Menu size={22} />}
            </button>
            <p className="admin-page-title truncate md:hidden">
              {currentPage?.label ?? t.common.adminTitle}
            </p>
            {!open ? (
              <ChromeLink href={wordmarkHref} aria-label={copy.brandLabel} className="focus-ring hidden items-center rounded-lg md:inline-flex">
                <BrandLockup className="h-8" />
              </ChromeLink>
            ) : null}
          </div>
          {chromeActions}
        </header>
        <main className="flex-1 bg-[color-mix(in_srgb,var(--background)_94%,var(--accent))] p-4 md:p-8">
          {billing && pathname !== "/admin/billing" ? (
            <BillingBanner status={billing.status} trialEndsAt={billing.trialEndsAt} />
          ) : null}
          {supportPinned && !platformRoute ? (
            <SupportStudioBanner
              host={hostLabel ?? ""}
              workspaceId={workspaceId}
              published={workspacePublished}
              onPublished={() => setWorkspacePublished(true)}
              onBack={() => {
                clearSupportWorkspaceId(window.sessionStorage);
                router.push("/admin/platform/sites");
              }}
            />
          ) : null}
          {platformAdmin && !workspaceId ? (
            <div className="glass-panel mb-4 rounded-2xl p-4">
              <p className="font-medium">{claimCopy.noSalonTitle}</p>
              <Link href="/admin/platform/sites" className="btn-primary mt-3 inline-flex">
                {claimCopy.noSalonCta}
              </Link>
            </div>
          ) : null}
          {isPhoneSetupPath(pathname) ? null : <PushEnableStrip />}
          {children}
        </main>
      </div>
    </div>
  );
}

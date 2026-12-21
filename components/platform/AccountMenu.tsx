"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  Check,
  ChevronDown,
  CircleUserRound,
  Clock,
  CreditCard,
  List,
  ExternalLink,
  Store,
  Users,
  LogIn,
  LogOut,
  Monitor,
  MoonStar,
  Sparkles,
  SunMedium,
  UserPlus,
  Globe,
  type LucideIcon,
} from "lucide-react";
import { leaveAuthenticatedSession } from "@/lib/auth/clientLogout";
import { useHydrated } from "@/lib/hydration/useHydrated";
import { hasPlatformAdminRoles } from "@/lib/auth/jwtRoles";
import {
  readCurrentUser,
  resolveCurrentAdminWorkspaceId,
  subscribeSessionUser,
  workspaceIdFromUser,
} from "@/lib/auth/currentWorkspace";
import { resolveAdminStorefrontHostLabel } from "@/lib/admin/adminStorefrontHostLabel";
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { loadCurrentUser } from "@/lib/users/meApi";
import { hostStorefrontAbsoluteUrl } from "@/lib/bookslot/demoSalonUrl";
import type { AppLocale } from "@/lib/i18n/locales";
import {
  PLATFORM_LOCALE_FLAG_MUTED,
  PLATFORM_LOCALE_FLAGS,
  PLATFORM_LOCALE_NATIVE_NAMES,
  PLATFORM_PICKER_LOCALES,
  platformPickerOptions,
  type PlatformPickerLocale,
} from "@/lib/i18n/detectPreferredLocale";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { navigateDocument } from "@/lib/admin/adminDocumentNav";
import { useTheme } from "@/lib/theme/AppThemeProvider";


function MenuLink({
  href,
  icon: Icon,
  onNavigate,
  children,
}: {
  href: string;
  icon: LucideIcon;
  onNavigate: () => void;
  children: ReactNode;
}) {
  const className =
    "flex items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]";
  return (
    <a href={href} role="menuitem" className={className} onClick={onNavigate}>
      <Icon className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
      {children}
    </a>
  );
}

function LocaleFlag({ flag, muted }: { flag: string; muted?: boolean }) {
  if (muted) {
    return <span className="inline-block size-[1em] shrink-0" aria-hidden />;
  }
  return (
    <span className="shrink-0 text-base leading-none" aria-hidden>
      {flag}
    </span>
  );
}

function pickerLocale(locale: AppLocale): PlatformPickerLocale {
  return (PLATFORM_PICKER_LOCALES as readonly string[]).includes(locale)
    ? (locale as PlatformPickerLocale)
    : "uk";
}

export function AccountMenu({ showGuestAuth = true }: { showGuestAuth?: boolean }) {
  const { locale, setLocale } = useAppLocale();
  const copy = platformStrings(locale);
  const pathname = usePathname();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const mounted = useHydrated();
  const user = useSyncExternalStore(subscribeSessionUser, readCurrentUser, () => null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);
  const langListRef = useRef<HTMLUListElement | null>(null);

  const currentLocale = pickerLocale(locale);
  const loggedIn = mounted && Boolean(user);
  const hasWorkspace = Boolean(workspaceIdFromUser(user));
  const platformAdmin = hasPlatformAdminRoles(user?.roles);

  useEffect(() => {
    void loadCurrentUser();
  }, []);

  useEffect(() => {
    setOpen(false);
    setLangOpen(false);
  }, [pathname, locale]);

  const routerSearch =
    mounted && typeof window !== "undefined" ? window.location.search.replace(/^\?/, "") : "";
  const workspaceId = resolveCurrentAdminWorkspaceId({
    jwtWorkspaceId: mounted ? workspaceIdFromUser(user) : "",
    isPlatformAdmin: platformAdmin,
    search: routerSearch ? `?${routerSearch}` : "",
    storage: typeof window === "undefined" || !mounted ? null : window.sessionStorage,
  });
  const workspaceQuery = useAdminWorkspace(workspaceId);
  const hostLabel = resolveAdminStorefrontHostLabel({
    workspace: mounted ? workspaceQuery.data : null,
    user: mounted ? user : null,
    workspaceId: mounted ? workspaceId : null,
  });
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const siteUrl = hostStorefrontAbsoluteUrl(hostLabel, origin, process.env.NODE_ENV ?? "development");

  useLayoutEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      const target = e.target as Node;
      const inLang =
        langRef.current?.contains(target) || langListRef.current?.contains(target);
      if (langOpen && !inLang) setLangOpen(false);
      const inside =
        rootRef.current?.contains(target) ||
        panelRef.current?.contains(target) ||
        langListRef.current?.contains(target);
      if (!inside) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (langOpen) setLangOpen(false);
      else setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, langOpen]);

  const themeChoice = mounted ? theme ?? "system" : "system";
  const themeOptions = useMemo(
    () => [
      { id: "system" as const, icon: Monitor, label: copy.themeSystem },
      { id: "dark" as const, icon: MoonStar, label: copy.themeDark },
      { id: "light" as const, icon: SunMedium, label: copy.themeLight },
    ],
    [copy],
  );

  function chooseLocale(next: AppLocale) {
    setLangOpen(false);
    setOpen(false);
    if (next === locale) return;
    setLocale(next);
  }

  return (
    <div className="relative" ref={rootRef} suppressHydrationWarning>
      <button
        type="button"
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] shadow-sm outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={loggedIn ? copy.menuAccount : copy.menuGuest}
        onClick={() => {
          setLangOpen(false);
          setOpen((v) => !v);
        }}
      >
        <CircleUserRound className="size-5" strokeWidth={1.6} aria-hidden />
      </button>

      {open && mounted
        ? createPortal(
            <div className="fixed inset-0 z-[500]">
              <button
                type="button"
                className="account-menu-scrim absolute inset-0"
                aria-label="Close"
                onClick={() => {
                  setLangOpen(false);
                  setOpen(false);
                }}
              />
              <div
                ref={panelRef}
                className="account-menu-panel glass-panel-strong z-[1] flex max-h-[min(85dvh,calc(100vh-2rem))] flex-col overflow-visible rounded-2xl shadow-xl"
                role="menu"
              >
          <div className="relative z-20 overflow-visible border-b border-[var(--surface-border)] px-4 py-3">
            <p className="text-sm font-semibold">{loggedIn ? copy.menuAccount : copy.menuGuest}</p>
            <div className="mt-3 flex items-center gap-2">
              <div className="relative min-w-0 flex-1" ref={langRef}>
                <button
                  type="button"
                  className={`flex h-10 w-full items-center gap-2 rounded-full border px-2.5 text-left outline-none transition ${
                    langOpen
                      ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,var(--background))]"
                      : "border-[var(--surface-border)] bg-[var(--background)]"
                  }`}
                  aria-label={copy.language}
                  aria-haspopup="listbox"
                  aria-expanded={langOpen}
                  onClick={() => setLangOpen((v) => !v)}
                >
                  <LocaleFlag
                    flag={PLATFORM_LOCALE_FLAGS[currentLocale]}
                    muted={PLATFORM_LOCALE_FLAG_MUTED[currentLocale]}
                  />
                  <span className="min-w-0 flex-1 truncate text-xs font-medium">
                    {PLATFORM_LOCALE_NATIVE_NAMES[currentLocale]}
                  </span>
                  <ChevronDown
                    className={`size-3.5 shrink-0 text-muted-foreground transition-transform ${langOpen ? "rotate-180" : ""}`}
                    strokeWidth={2}
                    aria-hidden
                  />
                </button>
                {langOpen ? (
                  <ul
                    ref={langListRef}
                    className="account-lang-list max-h-64"
                    role="listbox"
                    aria-label={copy.language}
                  >
                    {platformPickerOptions().map((opt) => {
                      const active = opt.id === currentLocale;
                      return (
                        <li key={opt.id} role="option" aria-selected={active}>
                          <button
                            type="button"
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-foreground outline-none"
                            onClick={() => chooseLocale(opt.id)}
                          >
                            <LocaleFlag flag={opt.flag} muted={opt.mutedFlag} />
                            <span className="min-w-0 flex-1 truncate">{opt.name}</span>
                            {active ? (
                              <Check className="size-3.5 shrink-0 text-[var(--accent)]" strokeWidth={2.25} aria-hidden />
                            ) : null}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </div>
              <div className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_35%,transparent)] p-1">
                {themeOptions.map((opt) => {
                  const active = themeChoice === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!mounted}
                      className={`grid size-8 place-items-center rounded-full outline-none ${
                        active
                          ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                      aria-pressed={active}
                      title={opt.label + (opt.id === "system" && mounted && resolvedTheme ? ` (${resolvedTheme})` : "")}
                      onClick={() => {
                        setLangOpen(false);
                        setTheme(opt.id);
                      }}
                    >
                      <Icon className="size-4" strokeWidth={1.75} aria-hidden />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {loggedIn || showGuestAuth ? (
          <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain py-1">
            {loggedIn ? (
              <>
                {hasWorkspace ? (
                  <>
                    <MenuLink href="/admin/calendar" icon={CalendarDays} onNavigate={() => setOpen(false)}>
                      {copy.menuCalendar}
                    </MenuLink>
                    <MenuLink href="/admin/services" icon={List} onNavigate={() => setOpen(false)}>
                      {copy.menuServices}
                    </MenuLink>
                    <MenuLink href="/admin/opening-hours" icon={Clock} onNavigate={() => setOpen(false)}>
                      {copy.menuOpeningHours}
                    </MenuLink>
                    <MenuLink href="/admin/settings/site" icon={Store} onNavigate={() => setOpen(false)}>
                      {copy.menuStudioProfile}
                    </MenuLink>
                    <MenuLink href="/admin/account" icon={CircleUserRound} onNavigate={() => setOpen(false)}>
                      {copy.menuAccount}
                    </MenuLink>
                    <MenuLink href="/admin/billing" icon={CreditCard} onNavigate={() => setOpen(false)}>
                      {copy.menuBilling}
                    </MenuLink>
                    <MenuLink href="/admin/clients" icon={Users} onNavigate={() => setOpen(false)}>
                      {copy.menuClients}
                    </MenuLink>
                    {siteUrl ? (
                      <a
                        href={siteUrl}
                        role="menuitem"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                        onClick={() => setOpen(false)}
                      >
                        <ExternalLink className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
                        {copy.menuViewSite}
                      </a>
                    ) : null}
                  </>
                ) : (
                  <MenuLink href="/onboarding" icon={Sparkles} onNavigate={() => setOpen(false)}>
                    {copy.menuOnboarding}
                  </MenuLink>
                )}
                {platformAdmin ? (
                  <div className="mt-1 border-t border-[var(--surface-border)] pt-2">
                    <p className="section-label px-4 py-1">{copy.menuSuperAdminOnly}</p>
                    <MenuLink href="/admin/platform/sites" icon={Globe} onNavigate={() => setOpen(false)}>
                      {copy.menuClientSites}
                    </MenuLink>
                  </div>
                ) : null}
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-[var(--danger)] outline-none hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                  onClick={() => {
                    setOpen(false);
                    leaveAuthenticatedSession();
                  }}
                >
                  <LogOut className="size-4" strokeWidth={1.7} aria-hidden />
                  {copy.menuLogout}
                </button>
              </>
            ) : showGuestAuth ? (
              <>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  onClick={() => {
                    const next = pathname || "/";
                    navigateDocument(`/auth/login?next=${encodeURIComponent(next.startsWith("/auth/") ? "/" : next)}`);
                    setOpen(false);
                  }}
                >
                  <LogIn className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
                  {copy.menuLogin}
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  onClick={() => {
                    navigateDocument("/auth/register");
                    setOpen(false);
                  }}
                >
                  <UserPlus className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
                  {copy.menuRegister}
                </button>
              </>
            ) : null}
          </div>
          ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

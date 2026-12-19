"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import { discardExpiredAuthSession, peekStoredAuthToken } from "@/lib/auth/authSession";
import { leaveAuthenticatedSession } from "@/lib/auth/clientLogout";
import { useHydrated } from "@/lib/hydration/useHydrated";
import { hasPlatformAdminAccess } from "@/lib/auth/jwtRoles";
import { readHostLabelFromToken, readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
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
import { shouldUseDocumentNavigation } from "@/lib/admin/adminDocumentNav";
import { useTheme } from "@/lib/theme/AppThemeProvider";

function subscribeAuth(onStoreChange: () => void) {
  window.addEventListener("auth:changed", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("auth:changed", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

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
  if (shouldUseDocumentNavigation(href)) {
    return (
      <a href={href} role="menuitem" className={className} onClick={onNavigate}>
        <Icon className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
        {children}
      </a>
    );
  }
  return (
    <Link href={href} role="menuitem" className={className} onNavigate={onNavigate}>
      <Icon className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
      {children}
    </Link>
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

const VIEWPORT_MARGIN_PX = 16;
const PANEL_MAX_WIDTH_PX = 18.5 * 16;
const MOBILE_VIEWPORT_MAX_PX = 639;

type PanelPlacement = {
  top: number;
  left?: number;
  right?: number;
  width?: number;
};

type LangListPlacement = {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
};

/** Keep the menu panel fully inside the viewport; on narrow screens span horizontal insets. */
function measurePanelPlacement(
  trigger: DOMRect,
  viewportWidth: number,
  viewportHeight: number,
): PanelPlacement {
  const margin = VIEWPORT_MARGIN_PX;
  const maxWidth = Math.min(viewportWidth - margin * 2, PANEL_MAX_WIDTH_PX);
  const triggerValid = trigger.width > 0 && trigger.height > 0;
  const anchor = triggerValid
    ? trigger
    : new DOMRect(viewportWidth - 56 - margin, margin, 40, 40);

  const top = Math.min(Math.max(margin, anchor.bottom + 8), viewportHeight - margin);

  if (viewportWidth <= MOBILE_VIEWPORT_MAX_PX) {
    return { top, left: margin, right: margin };
  }

  let right = Math.max(margin, viewportWidth - anchor.right);
  const leftEdge = viewportWidth - right - maxWidth;
  if (leftEdge < margin) {
    right = viewportWidth - maxWidth - margin;
  }
  return { top, right, width: maxWidth };
}

function measureLangListPlacement(
  trigger: DOMRect,
  viewportWidth: number,
  viewportHeight: number,
): LangListPlacement {
  const margin = VIEWPORT_MARGIN_PX;
  const width = Math.min(Math.max(trigger.width, 0), viewportWidth - margin * 2);
  let left = trigger.left;
  if (left + width > viewportWidth - margin) {
    left = viewportWidth - margin - width;
  }
  left = Math.max(margin, left);

  const spaceBelow = viewportHeight - trigger.bottom - margin;
  const cap = Math.min(viewportHeight * 0.4, 224);
  const maxHeight = Math.max(88, Math.min(cap, spaceBelow));
  let top = trigger.bottom + 6;
  if (top + maxHeight > viewportHeight - margin && trigger.top > maxHeight + margin) {
    top = trigger.top - 6 - maxHeight;
  }

  return { top, left, width: width || viewportWidth - margin * 2, maxHeight };
}

export function AccountMenu({ showGuestAuth = true }: { showGuestAuth?: boolean }) {
  const { locale, setLocale } = useAppLocale();
  const copy = platformStrings(locale);
  const router = useRouter();
  const pathname = usePathname();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const mounted = useHydrated();
  const token = useSyncExternalStore(subscribeAuth, peekStoredAuthToken, () => null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);
  const langListRef = useRef<HTMLUListElement | null>(null);
  const [panelPlacement, setPanelPlacement] = useState<PanelPlacement>({
    top: VIEWPORT_MARGIN_PX,
    right: VIEWPORT_MARGIN_PX,
    width: PANEL_MAX_WIDTH_PX,
  });
  const [langPos, setLangPos] = useState<LangListPlacement>({
    top: 0,
    left: 0,
    width: 0,
    maxHeight: 160,
  });

  const currentLocale = pickerLocale(locale);
  const loggedIn = mounted && Boolean(token);
  const hasWorkspace = Boolean(readWorkspaceIdFromToken(token));
  const platformAdmin = hasPlatformAdminAccess(token);

  useEffect(() => {
    if (!discardExpiredAuthSession()) return;
    window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "expired" } }));
  }, []);

  useEffect(() => {
    setOpen(false);
    setLangOpen(false);
  }, [pathname, locale]);

  const hostLabel = readHostLabelFromToken(token);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const siteUrl = hostStorefrontAbsoluteUrl(hostLabel, origin, process.env.NODE_ENV ?? "development");

  useLayoutEffect(() => {
    if (!open) return;
    function place() {
      const el = rootRef.current;
      if (!el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setPanelPlacement(measurePanelPlacement(el.getBoundingClientRect(), vw, vh));
      const trigger = langRef.current;
      if (!trigger) return;
      setLangPos(measureLangListPlacement(trigger.getBoundingClientRect(), vw, vh));
    }
    place();
    const raf = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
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
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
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
          if (discardExpiredAuthSession()) {
            window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "expired" } }));
          }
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
                className="glass-panel-strong fixed z-[1] max-h-[min(85dvh,calc(100vh-2rem))] overflow-x-hidden overflow-y-auto overscroll-contain rounded-2xl shadow-xl"
                style={{
                  top: panelPlacement.top,
                  ...(panelPlacement.left != null ? { left: panelPlacement.left } : undefined),
                  ...(panelPlacement.right != null ? { right: panelPlacement.right } : undefined),
                  ...(panelPlacement.width != null ? { width: panelPlacement.width } : undefined),
                }}
                role="menu"
              >
          <div className="border-b border-[var(--surface-border)] px-4 py-3">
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
          <div className="py-1">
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
                    router.push(`/auth/login?next=${encodeURIComponent(next.startsWith("/auth/") ? "/" : next)}`);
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
                    router.push("/auth/register");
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
              {langOpen ? (
                <ul
                  ref={langListRef}
                  className="account-lang-list"
                  role="listbox"
                  aria-label={copy.language}
                  style={{
                    top: langPos.top,
                    left: langPos.left,
                    width: langPos.width,
                    maxHeight: langPos.maxHeight,
                  }}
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
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

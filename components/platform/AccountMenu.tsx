"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
  BarChart3,
  CalendarDays,
  Check,
  ChevronDown,
  CircleUserRound,
  CreditCard,
  ExternalLink,
  Globe,
  LogIn,
  LogOut,
  Monitor,
  MoonStar,
  Shield,
  Sparkles,
  SunMedium,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { clearAllAuthSessions, getFullAuthToken } from "@/lib/auth/authSession";
import { readHostLabelFromToken, readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
import { hostStorefrontAbsoluteUrl } from "@/lib/bookslot/demoSalonUrl";
import type { AppLocale } from "@/lib/i18n/locales";
import {
  PLATFORM_LOCALE_NATIVE_NAMES,
  PLATFORM_PICKER_LOCALES,
  type PlatformPickerLocale,
} from "@/lib/i18n/detectPreferredLocale";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";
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
  onClick,
  children,
}: {
  href: string;
  icon: LucideIcon;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
      onClick={onClick}
    >
      <Icon className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
      {children}
    </Link>
  );
}

function pickerLocale(locale: AppLocale): PlatformPickerLocale {
  return (PLATFORM_PICKER_LOCALES as readonly string[]).includes(locale)
    ? (locale as PlatformPickerLocale)
    : "uk";
}

export function AccountMenu() {
  const { locale, setLocale } = useAppLocale();
  const copy = platformStrings(locale);
  const router = useRouter();
  const pathname = usePathname();
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const token = useSyncExternalStore(subscribeAuth, getFullAuthToken, () => null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const langRef = useRef<HTMLDivElement | null>(null);

  const currentLocale = pickerLocale(locale);
  const loggedIn = Boolean(token);
  const hasWorkspace = Boolean(readWorkspaceIdFromToken(token));
  const hostLabel = readHostLabelFromToken(token);
  const origin = useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
  const siteUrl = hostStorefrontAbsoluteUrl(hostLabel, origin, process.env.NODE_ENV ?? "development");

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      const target = e.target as Node;
      if (langOpen && langRef.current && !langRef.current.contains(target)) {
        setLangOpen(false);
        if (rootRef.current?.contains(target)) return;
      }
      if (rootRef.current && !rootRef.current.contains(target)) {
        setOpen(false);
      }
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
    if (next === locale) return;
    setLocale(next);
    router.refresh();
  }

  return (
    <div className="relative" ref={rootRef} suppressHydrationWarning>
      <button
        type="button"
        className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] shadow-sm outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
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

      {open ? (
        <div className="glass-panel-strong absolute right-0 z-50 mt-2 w-[min(calc(100vw-2rem),18.5rem)] overflow-visible rounded-2xl shadow-xl">
          <div className="border-b border-[var(--surface-border)] px-4 py-3">
            <p className="text-sm font-semibold">{loggedIn ? copy.menuAccount : copy.menuGuest}</p>
            <div className="mt-3 flex items-center gap-2">
              <div className="relative min-w-0 flex-1" ref={langRef}>
                <button
                  type="button"
                  className={`flex h-10 w-full items-center gap-2 rounded-full border px-2.5 text-left outline-none transition ${
                    langOpen
                      ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                      : "border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_35%,transparent)]"
                  }`}
                  aria-label={copy.language}
                  aria-haspopup="listbox"
                  aria-expanded={langOpen}
                  onClick={() => setLangOpen((v) => !v)}
                >
                  <Globe className="size-4 shrink-0 text-[var(--accent)]" strokeWidth={1.75} aria-hidden />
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
                    className="absolute left-0 right-0 z-20 mt-1.5 overflow-hidden rounded-xl border border-[var(--surface-border)] bg-[var(--surface-strong)] py-1 shadow-lg"
                    role="listbox"
                    aria-label={copy.language}
                  >
                    {PLATFORM_PICKER_LOCALES.map((id) => {
                      const active = id === currentLocale;
                      return (
                        <li key={id} role="option" aria-selected={active}>
                          <button
                            type="button"
                            className={`flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] ${
                              active ? "text-foreground" : "text-muted-foreground"
                            }`}
                            onClick={() => chooseLocale(id)}
                          >
                            <span className="min-w-0 flex-1 truncate">{PLATFORM_LOCALE_NATIVE_NAMES[id]}</span>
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
          <div className="py-1">
            {loggedIn ? (
              <>
                {hasWorkspace ? (
                  <>
                    <MenuLink href="/admin/calendar" icon={CalendarDays} onClick={() => setOpen(false)}>
                      {copy.menuCalendar}
                    </MenuLink>
                    <MenuLink href="/admin/account" icon={CircleUserRound} onClick={() => setOpen(false)}>
                      {copy.menuAccount}
                    </MenuLink>
                    <MenuLink href="/admin/security" icon={Shield} onClick={() => setOpen(false)}>
                      {copy.menuSecurity}
                    </MenuLink>
                    <MenuLink href="/admin/billing" icon={CreditCard} onClick={() => setOpen(false)}>
                      {copy.menuBilling}
                    </MenuLink>
                    <MenuLink href="/admin/analytics" icon={BarChart3} onClick={() => setOpen(false)}>
                      {copy.menuStatistics}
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
                  <MenuLink href="/onboarding" icon={Sparkles} onClick={() => setOpen(false)}>
                    {copy.menuOnboarding}
                  </MenuLink>
                )}
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-[var(--danger)] outline-none hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                  onClick={() => {
                    setOpen(false);
                    clearAllAuthSessions();
                    window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "logout" } }));
                    router.replace("/");
                  }}
                >
                  <LogOut className="size-4" strokeWidth={1.7} aria-hidden />
                  {copy.menuLogout}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  onClick={() => {
                    setOpen(false);
                    const next = pathname || "/";
                    router.push(`/auth/login?next=${encodeURIComponent(next.startsWith("/auth/") ? "/" : next)}`);
                  }}
                >
                  <LogIn className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
                  {copy.menuLogin}
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm outline-none hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  onClick={() => {
                    setOpen(false);
                    router.push("/auth/register");
                  }}
                >
                  <UserPlus className="size-4 opacity-80" strokeWidth={1.7} aria-hidden />
                  {copy.menuRegister}
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

function subscribeAuth(onStoreChange: () => void) {
  window.addEventListener("auth:changed", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("auth:changed", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}
import { Languages, LogIn, LogOut, Monitor, Moon, Sun, User2, UserPlus } from "lucide-react";
import { clearAllAuthSessions, getFullAuthToken } from "@/lib/auth/authSession";
import type { AppLocale } from "@/lib/i18n/locales";
import {
  PLATFORM_LOCALE_NATIVE_NAMES,
  PLATFORM_PICKER_LOCALES,
  type PlatformPickerLocale,
} from "@/lib/i18n/detectPreferredLocale";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useTheme } from "@/lib/theme/AppThemeProvider";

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
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const token = useSyncExternalStore(subscribeAuth, getFullAuthToken, () => null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const currentLocale = pickerLocale(locale);
  const loggedIn = Boolean(token);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const themeChoice = mounted ? theme ?? "system" : "system";
  const themeOptions = useMemo(
    () => [
      { id: "system" as const, icon: Monitor, label: copy.themeSystem },
      { id: "dark" as const, icon: Moon, label: copy.themeDark },
      { id: "light" as const, icon: Sun, label: copy.themeLight },
    ],
    [copy],
  );

  function chooseLocale(next: AppLocale) {
    if (next === locale) return;
    setLocale(next);
    router.refresh();
  }

  return (
    <div className="relative" ref={rootRef} suppressHydrationWarning>
      <button
        type="button"
        className="focus-ring flex size-10 shrink-0 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] shadow-sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={loggedIn ? copy.menuAccount : copy.menuGuest}
        onClick={() => setOpen((v) => !v)}
      >
        <User2 className="size-4" aria-hidden />
      </button>

      {open ? (
        <div
          className="glass-panel-strong absolute right-0 z-50 mt-2 w-[min(calc(100vw-2rem),18rem)] overflow-hidden rounded-2xl shadow-xl"
          role="menu"
        >
          <div className="border-b border-[var(--surface-border)] px-4 py-3">
            <p className="text-sm font-semibold">{loggedIn ? copy.menuAccount : copy.menuGuest}</p>
            <div className="mt-3 flex items-center gap-2">
              <label className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-[var(--surface-border)] px-2">
                <Languages className="size-3.5 shrink-0" aria-hidden />
                <select
                  className="focus-ring h-10 min-w-0 flex-1 bg-transparent text-xs font-medium"
                  aria-label={copy.language}
                  value={currentLocale}
                  onChange={(e) => chooseLocale(e.target.value as AppLocale)}
                >
                  {PLATFORM_PICKER_LOCALES.map((id) => (
                    <option key={id} value={id}>
                      {PLATFORM_LOCALE_NATIVE_NAMES[id]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--surface-border)] p-1">
                {themeOptions.map((opt) => {
                  const active = themeChoice === opt.id;
                  const Icon = opt.icon;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!mounted}
                      className={`focus-ring grid size-8 place-items-center rounded-md ${
                        active ? "bg-[color-mix(in_srgb,var(--foreground)_10%,transparent)]" : ""
                      }`}
                      aria-pressed={active}
                      title={opt.label + (opt.id === "system" && mounted && resolvedTheme ? ` (${resolvedTheme})` : "")}
                      onClick={() => setTheme(opt.id)}
                    >
                      <Icon className="size-3.5" aria-hidden />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="py-1">
            {loggedIn ? (
              <>
                <Link
                  href="/admin/calendar"
                  role="menuitem"
                  className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  onClick={() => setOpen(false)}
                >
                  <User2 className="size-4 opacity-80" aria-hidden />
                  {copy.menuAccount}
                </Link>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-[var(--danger)] hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]"
                  onClick={() => {
                    setOpen(false);
                    clearAllAuthSessions();
                    window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "logout" } }));
                    router.replace("/");
                  }}
                >
                  <LogOut className="size-4" aria-hidden />
                  {copy.menuLogout}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  onClick={() => {
                    setOpen(false);
                    const next = pathname || "/";
                    router.push(`/auth/login?next=${encodeURIComponent(next.startsWith("/auth/") ? "/" : next)}`);
                  }}
                >
                  <LogIn className="size-4 opacity-80" aria-hidden />
                  {copy.menuLogin}
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  onClick={() => {
                    setOpen(false);
                    router.push("/auth/register");
                  }}
                >
                  <UserPlus className="size-4 opacity-80" aria-hidden />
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

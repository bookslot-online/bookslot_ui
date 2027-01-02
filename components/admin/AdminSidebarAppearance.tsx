"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronUp, Monitor, MoonStar, SunMedium } from "lucide-react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useHydrated } from "@/lib/hydration/useHydrated";
import {
  PLATFORM_LOCALE_FLAG_MUTED,
  PLATFORM_LOCALE_FLAGS,
  PLATFORM_LOCALE_NATIVE_NAMES,
  PLATFORM_PICKER_LOCALES,
  platformPickerOptions,
  type PlatformPickerLocale,
} from "@/lib/i18n/detectPreferredLocale";
import type { AppLocale } from "@/lib/i18n/locales";
import { platformStrings } from "@/lib/i18n/platform-strings";
import { useTheme } from "@/lib/theme/AppThemeProvider";

function pickerLocale(locale: AppLocale): PlatformPickerLocale {
  return (PLATFORM_PICKER_LOCALES as readonly string[]).includes(locale)
    ? (locale as PlatformPickerLocale)
    : "uk";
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

export function AdminSidebarAppearance() {
  const { locale, setLocale, copy: ui } = useAppLocale();
  const copy = platformStrings(locale);
  const { theme, resolvedTheme, setTheme } = useTheme();
  const mounted = useHydrated();
  const [langOpen, setLangOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const currentLocale = pickerLocale(locale);
  const themeChoice = mounted ? theme ?? "system" : "system";

  const themeOptions = useMemo(
    () => [
      { id: "light" as const, icon: SunMedium, label: copy.themeLight },
      { id: "system" as const, icon: Monitor, label: copy.themeSystem },
      { id: "dark" as const, icon: MoonStar, label: copy.themeDark },
    ],
    [copy],
  );

  useEffect(() => {
    if (!langOpen) return;
    function onDoc(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setLangOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLangOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [langOpen]);

  function chooseLocale(next: AppLocale) {
    setLangOpen(false);
    if (next === locale) return;
    setLocale(next);
  }

  return (
    <div
      ref={rootRef}
      className="shrink-0 bg-[linear-gradient(180deg,transparent,color-mix(in_srgb,var(--surface)_90%,transparent)_32%)] px-3.5 pb-3 pt-1.5"
    >
      <div className="flex flex-col gap-1.5 rounded-2xl border border-[color-mix(in_srgb,var(--surface-border)_88%,var(--accent))] bg-[color-mix(in_srgb,var(--foreground)_4%,var(--surface))] p-1.5 shadow-[0_1px_0_color-mix(in_srgb,#fff_36%,transparent)_inset]">
        <div className="relative">
          <button
            type="button"
            className={`focus-ring flex h-11 w-full items-center gap-2 rounded-xl border px-2.5 text-left outline-none transition ${
              langOpen
                ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,var(--background))]"
                : "border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_55%,transparent)] hover:bg-[color-mix(in_srgb,var(--foreground)_5%,var(--background))]"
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
            <span className="min-w-0 flex-1 truncate text-sm font-medium tracking-tight">
              {PLATFORM_LOCALE_NATIVE_NAMES[currentLocale]}
            </span>
            <ChevronUp
              className={`size-3.5 shrink-0 text-muted-foreground transition-transform ${langOpen ? "rotate-180" : ""}`}
              strokeWidth={2}
              aria-hidden
            />
          </button>

          {langOpen ? (
            <ul
              className="absolute inset-x-0 bottom-[calc(100%+0.4rem)] z-20 max-h-[min(18rem,48dvh)] overflow-y-auto overscroll-contain rounded-xl border border-[var(--surface-border)] bg-[var(--surface-strong)] p-1 shadow-[0_12px_32px_color-mix(in_srgb,var(--foreground)_18%,transparent)]"
              role="listbox"
              aria-label={copy.language}
            >
              {platformPickerOptions().map((opt) => {
                const active = opt.id === currentLocale;
                return (
                  <li key={opt.id} role="option" aria-selected={active}>
                    <button
                      type="button"
                      className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 py-2.5 text-left text-sm font-medium outline-none ${
                        active
                          ? "bg-[color-mix(in_srgb,var(--accent)_14%,transparent)]"
                          : "hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                      }`}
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

        <div
          className="grid grid-cols-3 gap-0.5 overflow-hidden rounded-xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_40%,transparent)] p-0.5"
          role="group"
          aria-label={ui.themeAppearance}
        >
          {themeOptions.map((opt) => {
            const active = themeChoice === opt.id;
            const Icon = opt.icon;
            const radiusClass =
              opt.id === "light"
                ? "rounded-l-[calc(0.75rem-0.125rem)] rounded-r-[0.65rem]"
                : opt.id === "dark"
                  ? "rounded-r-[calc(0.75rem-0.125rem)] rounded-l-[0.65rem]"
                  : "rounded-[0.65rem]";
            return (
              <button
                key={opt.id}
                type="button"
                disabled={!mounted}
                className={`focus-ring grid h-10 place-items-center outline-none transition ${radiusClass} ${
                  active
                    ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_1px_0_color-mix(in_srgb,#fff_28%,transparent)_inset]"
                    : "text-muted-foreground hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)] hover:text-foreground"
                }`}
                aria-pressed={active}
                aria-label={opt.label}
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
  );
}

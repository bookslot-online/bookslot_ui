"use client";

import { APP_LOCALES, LOCALE_LABELS, normalizeAppLocale, type AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { SalonThemeMenu } from "./SalonThemeMenu";

export function SalonProfileCluster({
  locale,
  setLocale,
  copy,
  brandAccent,
  accent,
  onAccentChange,
  className = "",
}: {
  locale: AppLocale;
  setLocale: (l: AppLocale) => void;
  copy: UiCopy;
  brandAccent: string;
  accent: string;
  onAccentChange: (hex: string, fromOverride?: boolean) => void;
  className?: string;
}) {
  return (
    <div
      className={`salon-profile-cluster ${className}`.trim()}
      role="group"
      aria-label={copy.ariaAppearance}
    >
      <select
        aria-label={copy.ariaLanguage}
        className="salon-profile-locale field-control field-control-select"
        value={locale}
        onChange={(e) => setLocale(normalizeAppLocale(e.target.value))}
      >
        {APP_LOCALES.map((l) => (
          <option key={l} value={l}>
            {LOCALE_LABELS[l]}
          </option>
        ))}
      </select>
      <SalonThemeMenu
        brandAccent={brandAccent}
        currentAccent={accent}
        copy={copy}
        embedded
        onAccentChange={(hex, fromOverride) => onAccentChange(hex, fromOverride)}
      />
    </div>
  );
}
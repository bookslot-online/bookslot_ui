"use client";

import {
  PLATFORM_LOCALE_NATIVE_NAMES,
  PLATFORM_PICKER_LOCALES,
  type PlatformPickerLocale,
} from "@/lib/i18n/detectPreferredLocale";
import { normalizeAppLocale, type AppLocale } from "@/lib/i18n/locales";

export function ClientLanguageSelect({
  label,
  value,
  onChange,
  className = "mt-1 block w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 text-sm",
}: {
  label: string;
  value: string;
  onChange: (locale: AppLocale) => void;
  className?: string;
}) {
  const selected = normalizeAppLocale(value);
  return (
    <label className="block text-sm text-foreground">
      <span className="block">{label}</span>
      <select
        aria-label={label}
        className={className}
        value={selected}
        onChange={(e) => onChange(normalizeAppLocale(e.target.value))}
      >
        {PLATFORM_PICKER_LOCALES.map((locale) => (
          <option key={locale} value={locale}>
            {PLATFORM_LOCALE_NATIVE_NAMES[locale as PlatformPickerLocale]}
          </option>
        ))}
      </select>
    </label>
  );
}

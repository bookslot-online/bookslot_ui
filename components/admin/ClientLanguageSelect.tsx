"use client";

import { useId } from "react";
import { AppSelect } from "@/components/ui/AppSelect";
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
  className = "",
}: {
  label: string;
  value: string;
  onChange: (locale: AppLocale) => void;
  className?: string;
}) {
  const labelId = useId();
  const selected = normalizeAppLocale(value);
  const options = PLATFORM_PICKER_LOCALES.map((locale) => ({
    value: locale,
    label: PLATFORM_LOCALE_NATIVE_NAMES[locale as PlatformPickerLocale],
  }));

  return (
    <div className="block text-sm text-foreground">
      <p id={labelId}>{label}</p>
      <AppSelect
        className={`mt-1 ${className}`.trim()}
        value={selected}
        placeholder={label}
        labelledBy={labelId}
        options={options}
        onChange={(next) => onChange(normalizeAppLocale(next))}
      />
    </div>
  );
}

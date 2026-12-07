import {
  PLATFORM_LOCALE_NATIVE_NAMES,
  type PlatformPickerLocale,
} from "@/lib/i18n/detectPreferredLocale";
import { parseAppLocale } from "@/lib/i18n/locales";

export function clientLanguageLabel(raw?: string | null): string {
  const parsed = parseAppLocale(raw);
  if (!parsed) return "";
  return PLATFORM_LOCALE_NATIVE_NAMES[parsed as PlatformPickerLocale] ?? parsed;
}

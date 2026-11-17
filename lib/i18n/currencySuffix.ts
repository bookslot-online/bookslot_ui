import { normalizeAppLocale, type AppLocale } from "./locales";

const SUFFIX_BY_LOCALE: Record<AppLocale, string> = {
  cs: "Kč",
  uk: "₴",
  ru: "₴",
  de: "€",
  fr: "€",
  es: "€",
  "pt-BR": "€",
  en: "$",
  pl: "₴",
};

export function currencySuffixForLocale(locale: string): string {
  return SUFFIX_BY_LOCALE[normalizeAppLocale(locale)];
}

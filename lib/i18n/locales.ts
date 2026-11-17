export const APP_LOCALES = ["uk", "ru", "en", "de", "fr", "es", "pt-BR", "cs", "pl"] as const;
export type AppLocale = (typeof APP_LOCALES)[number];

export const LOCALE_LABELS: Record<AppLocale, string> = {
  uk: "UA",
  ru: "RU",
  en: "EN",
  de: "DE",
  fr: "FR",
  es: "ES",
  "pt-BR": "PT",
  cs: "CS",
  pl: "PL",
};

export function normalizeAppLocale(raw?: string | null): AppLocale {
  if (!raw) return "cs";
  const t = raw.trim();
  if ((APP_LOCALES as readonly string[]).includes(t)) return t as AppLocale;
  if (t === "pt" || t.startsWith("pt-")) return "pt-BR";
  const base = t.split("-")[0];
  if ((APP_LOCALES as readonly string[]).includes(base)) return base as AppLocale;
  return "cs";
}
export function pickLocalized(
  map: Record<string, string> | undefined,
  locale: string,
  fallbacks: string[] = ["en", "cs", "uk"],
): string {
  if (!map) return "";
  if (map[locale]) return map[locale];
  for (const fb of fallbacks) {
    if (map[fb]) return map[fb];
  }
  const first = Object.values(map)[0];
  return first ?? "";
}

/** Visitor locale only — never borrow another language's markup. */
export function pickLocalizedRichText(
  map: Record<string, string> | undefined,
  locale: string,
  fallbacks: string[] = ["en", "cs", "uk"],
): string {
  return pickLocalized(map, locale, fallbacks);
}

/** Owner override for one locale only — no cross-locale fallback (use with built-in i18n defaults). */
export function pickLocaleOverride(
  map: Record<string, string> | undefined,
  locale: string,
): string | undefined {
  if (!map || !Object.prototype.hasOwnProperty.call(map, locale)) return undefined;
  return String(map[locale] ?? "").trim();
}

/** One owner-written string — not a translation per visitor language. */
export function pickOwnerText(map: Record<string, string> | undefined): string {
  if (!map) return "";
  for (const value of Object.values(map)) {
    if (value?.trim()) return value;
  }
  return "";
}

const OWNER_CONTENT_LOCALES = ["uk", "en", "cs", "de", "fr", "es", "pl", "ru"] as const;

/** Store the same client-written text on every locale key. */
export function broadcastOwnerText(
  value: string,
  existing?: Record<string, string>,
): Record<string, string> {
  const text = value.trim();
  const next: Record<string, string> = { ...(existing ?? {}) };
  for (const locale of OWNER_CONTENT_LOCALES) next[locale] = text;
  for (const key of Object.keys(next)) next[key] = text;
  return next;
}

/** PATCH only the active locale; leave other keys unchanged. */
export function mergeLocaleMap(
  existing: Record<string, string> | undefined,
  locale: string,
  value: string,
): Record<string, string> {
  return { ...(existing ?? {}), [locale]: value };
}

export function formatMinorUnits(cents: number, currency?: string, locale = "cs-CZ"): string {
  const code = currency && /^[A-Za-z]{3}$/.test(currency.trim()) ? currency.trim().toUpperCase() : "CZK";
  try {
    return new Intl.NumberFormat(locale, { style: "currency", currency: code }).format(cents / 100);
  } catch {
    return `${cents / 100} ${code}`;
  }
}
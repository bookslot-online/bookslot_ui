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

export function formatMinorUnits(cents: number, currency = "CZK"): string {
  return new Intl.NumberFormat("cs-CZ", { style: "currency", currency }).format(cents / 100);
}
export const DEFAULT_SERVICE_CURRENCY = "CZK";

export const SERVICE_CURRENCIES = [
  "CZK",
  "EUR",
  "UAH",
  "PLN",
  "USD",
  "GBP",
  "HUF",
  "RON",
  "CHF",
  "SEK",
  "NOK",
  "DKK",
] as const;

export type ServiceCurrency = (typeof SERVICE_CURRENCIES)[number];

export function normalizeCurrency(code?: string | null): string {
  const value = (code ?? "").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(value) ? value : DEFAULT_SERVICE_CURRENCY;
}

export function resolveDisplayCurrency(
  workspaceDefault?: string | null,
  override?: string | null,
): string {
  if (override && override.trim()) return normalizeCurrency(override);
  return normalizeCurrency(workspaceDefault);
}

export function defaultCurrencyForLocale(locale: string): string {
  const base = locale.trim().toLowerCase().split("-")[0];
  if (base === "uk" || base === "ru") return "UAH";
  if (base === "cs") return "CZK";
  return "EUR";
}

export function overrideOrNull(
  selected: string | null | undefined,
  workspaceDefault?: string | null,
): string | null {
  const resolved = normalizeCurrency(selected);
  return resolved === normalizeCurrency(workspaceDefault) ? null : resolved;
}

import { parseAppLocale, type AppLocale } from "./locales";

export const LOCALE_COOKIE = "app_locale";

/** Cookie wins so a client language switch is not overwritten by a stale server locale. */
export function localeFromCookieOrServer(
  cookieRaw: string | null | undefined,
  serverLocale: AppLocale,
): AppLocale {
  return parseAppLocale(cookieRaw) ?? serverLocale;
}

export function setLocaleCookie(locale: AppLocale) {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${LOCALE_COOKIE}=${encodeURIComponent(locale)}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function readLocaleCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}
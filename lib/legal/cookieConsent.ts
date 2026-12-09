export const COOKIE_CONSENT_KEY = "bookslot_cookie_consent";
export const COOKIE_SETTINGS_EVENT = "bookslot:cookie-settings";
export const COOKIE_CONSENT_EVENT = "bookslot:cookie-consent";

export type CookieConsent = { v: 1; maps: boolean; decidedAt: string };

function browserStorage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function readCookieConsent(): CookieConsent | null {
  const storage = browserStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      (parsed as { v?: unknown }).v !== 1 ||
      typeof (parsed as { maps?: unknown }).maps !== "boolean" ||
      typeof (parsed as { decidedAt?: unknown }).decidedAt !== "string"
    ) {
      return null;
    }
    return {
      v: 1,
      maps: (parsed as CookieConsent).maps,
      decidedAt: (parsed as CookieConsent).decidedAt,
    };
  } catch {
    return null;
  }
}

export function setCookieConsent(next: Omit<CookieConsent, "v">): CookieConsent {
  const value: CookieConsent = { v: 1, maps: next.maps, decidedAt: next.decidedAt };
  const storage = browserStorage();
  if (storage) {
    storage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(value));
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(COOKIE_CONSENT_EVENT));
  }
  return value;
}

export function hasMapsConsent(): boolean {
  return readCookieConsent()?.maps === true;
}

export function subscribeCookieSettings(cb: () => void): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }
  const onEvent = () => cb();
  window.addEventListener(COOKIE_SETTINGS_EVENT, onEvent);
  return () => window.removeEventListener(COOKIE_SETTINGS_EVENT, onEvent);
}

export function openCookieSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT));
}

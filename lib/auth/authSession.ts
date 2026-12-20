import { isJwtExpired } from "@/lib/auth/jwtPayload";
import { isPasswordCredentialsEnabledInToken } from "@/lib/auth/passwordCredentials";
import { isProfileSetupCompleteInToken } from "@/lib/auth/profileCompletion";
import { clearOnboardingUiStep } from "@/lib/bookslot/onboardingStep";

/** Legacy localStorage key; JWT is no longer stored in JS. Cleared on logout. */
export const AUTH_TOKEN_KEY = "auth_token";
export const AUTH_COOKIE_NAME = "at";

export function readNamedCookie(name: string, cookieSource?: string | null): string | null {
  const raw = cookieSource ?? (typeof document !== "undefined" ? document.cookie : "");
  if (!raw) return null;
  for (const part of raw.split(";")) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    if (trimmed.slice(0, eq) !== name) continue;
    const value = decodeURIComponent(trimmed.slice(eq + 1));
    return value;
  }
  return null;
}

/** Middleware can read httpOnly `at`. JS `document.cookie` cannot. */
export function hasAuthCookie(cookieSource?: string | null): boolean {
  const value = readNamedCookie(AUTH_COOKIE_NAME, cookieSource);
  return Boolean(value);
}

export function notifyAuthChanged(reason?: string) {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  window.dispatchEvent(
    reason
      ? new CustomEvent("auth:changed", { detail: { reason } })
      : new CustomEvent("auth:changed"),
  );
}

export function clearAuthCookie() {
  /* httpOnly `at` is cleared by POST /api/auth/logout, not by document.cookie. */
}

export function setAuthCookie(_token?: string, _maxAgeSeconds?: number) {
  /* Server Set-Cookie Max-Age 36000; UI must not write `at`. */
}

export function setFullAuthSession(_token?: string) {
  notifyAuthChanged();
}

export function clearAllAuthSessions() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    /* private mode */
  }
  clearOnboardingUiStep();
}

export function peekStoredAuthToken(): string | null {
  return null;
}

export function getBearerToken(): string | null {
  return null;
}

export function getFullAuthToken(): string | null {
  return null;
}

export function discardExpiredAuthSession(): boolean {
  if (typeof window === "undefined") return false;
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    /* private mode */
  }
  return false;
}

export function isFullyAuthenticatedInToken(token: string | null | undefined): boolean {
  return Boolean(
    token &&
      !isJwtExpired(token, Date.now()) &&
      isPasswordCredentialsEnabledInToken(token) &&
      isProfileSetupCompleteInToken(token),
  );
}

export function applyAuthSessionForToken(_token?: string | null) {
  setFullAuthSession();
}

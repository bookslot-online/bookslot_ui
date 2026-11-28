import { isJwtExpired } from "@/lib/auth/jwtPayload";
import { isPasswordCredentialsEnabledInToken } from "@/lib/auth/passwordCredentials";
import { isProfileSetupCompleteInToken } from "@/lib/auth/profileCompletion";
import { clearOnboardingUiStep } from "@/lib/bookslot/onboardingStep";

export const AUTH_TOKEN_KEY = "auth_token";

export function clearAuthCookie() {
  if (typeof document === "undefined") return;
  document.cookie = "at=; Path=/; Max-Age=0; SameSite=Lax";
}

export function setAuthCookie(token: string, maxAgeSeconds = 36000) {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `at=${token}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`;
}

export function setFullAuthSession(token: string) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  setAuthCookie(token);
  window.dispatchEvent(new CustomEvent("auth:changed"));
}

export function clearAllAuthSessions() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(AUTH_TOKEN_KEY);
  clearAuthCookie();
  clearOnboardingUiStep();
}

export function peekStoredAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

export function getBearerToken(): string | null {
  const token = peekStoredAuthToken();
  if (!token || isJwtExpired(token, Date.now())) return null;
  return token;
}

export function getFullAuthToken(): string | null {
  return getBearerToken();
}

export function discardExpiredAuthSession(): boolean {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (!token || !isJwtExpired(token, Date.now())) return false;
  clearAllAuthSessions();
  return true;
}

export function isFullyAuthenticatedInToken(token: string | null | undefined): boolean {
  return Boolean(
    token &&
      !isJwtExpired(token, Date.now()) &&
      isPasswordCredentialsEnabledInToken(token) &&
      isProfileSetupCompleteInToken(token),
  );
}

export function applyAuthSessionForToken(token: string) {
  setFullAuthSession(token);
}
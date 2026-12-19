import { clearAdminEntityCache } from "@/lib/admin/adminEntityCache";
import { getAdminQueryClient } from "@/lib/admin/adminQueryClient";
import { clearOnboardingDraft } from "@/lib/bookslot/onboardingDraft";
import { SALON_BRAND_COLORS_STORAGE_KEY, SALON_BRAND_VARS_STORAGE_KEY } from "@/lib/theme/salonAccent";
import { decodeJwtPayload } from "@/lib/auth/jwtPayload";
import { clearAllAuthSessions, peekStoredAuthToken } from "@/lib/auth/authSession";

export const CLIENT_LOGOUT_PATH = "/auth/login";

export function readDeviceIdFromToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const deviceId = decodeJwtPayload(token)?.deviceId;
  return typeof deviceId === "string" && deviceId.trim() ? deviceId.trim() : null;
}

export function currentSessionLogoutPath(deviceId: string): string {
  return `/api/v1/users/sessions/${encodeURIComponent(deviceId)}`;
}

function persistLogoutSessionRevoke(
  token: string,
  deviceId: string,
  doFetch: typeof fetch,
): void {
  void doFetch(currentSessionLogoutPath(deviceId), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
    keepalive: true,
    credentials: "include",
  });
}

function clearPersistedSalonBrand(): void {
  if (typeof sessionStorage === "undefined") return;
  try {
    sessionStorage.removeItem(SALON_BRAND_VARS_STORAGE_KEY);
    sessionStorage.removeItem(SALON_BRAND_COLORS_STORAGE_KEY);
  } catch {
    /* private mode */
  }
}

export function clearClientAuthState(): void {
  clearAllAuthSessions();
  clearOnboardingDraft();
  clearAdminEntityCache();
  getAdminQueryClient()?.clear();
  clearPersistedSalonBrand();
}

export function leaveAuthenticatedSession(opts?: {
  fetch?: typeof fetch;
  replaceLocation?: (href: string) => void;
}): void {
  const token = peekStoredAuthToken();
  const deviceId = readDeviceIdFromToken(token);
  const doFetch = opts?.fetch ?? (typeof fetch === "function" ? fetch.bind(globalThis) : undefined);
  if (token && deviceId && doFetch) {
    persistLogoutSessionRevoke(token, deviceId, doFetch);
  }
  clearClientAuthState();
  const replace = opts?.replaceLocation ?? ((href) => window.location.replace(href));
  replace(CLIENT_LOGOUT_PATH);
}

import { apiSessionInit } from "@/lib/api";
import { clearAdminEntityCache } from "@/lib/admin/adminEntityCache";
import { getAdminQueryClient } from "@/lib/admin/adminQueryClient";
import { rememberCurrentUser } from "@/lib/auth/currentWorkspace";
import { clearAllAuthSessions, notifyAuthChanged } from "@/lib/auth/authSession";
import { getApiBase } from "@/lib/apiBase";
import { clearOnboardingDraft } from "@/lib/bookslot/onboardingDraft";
import { SALON_BRAND_COLORS_STORAGE_KEY, SALON_BRAND_VARS_STORAGE_KEY } from "@/lib/theme/salonAccent";
import { markLoggedOut } from "@/lib/auth/logoutGuard";

export const CLIENT_LOGOUT_PATH = "/auth/login";
export const AUTH_LOGOUT_PATH = "/api/auth/logout";

function persistLogout(doFetch: typeof fetch): Promise<unknown> {
  const url = `${getApiBase()}${AUTH_LOGOUT_PATH}`;
  return doFetch(
    url,
    apiSessionInit({
      method: "POST",
      keepalive: true,
      body: "{}",
    }),
  ).catch(() => undefined);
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
  rememberCurrentUser(null);
  clearAllAuthSessions();
  clearOnboardingDraft();
  clearAdminEntityCache();
  getAdminQueryClient()?.clear();
  clearPersistedSalonBrand();
  markLoggedOut(typeof sessionStorage === "undefined" ? null : sessionStorage);
  notifyAuthChanged("logout");
}

export async function leaveAuthenticatedSession(opts?: {
  fetch?: typeof fetch;
  replaceLocation?: (href: string) => void;
}): Promise<void> {
  const doFetch =
    opts && "fetch" in opts
      ? opts.fetch
      : typeof fetch === "function"
        ? fetch.bind(globalThis)
        : undefined;
  if (doFetch) {
    await persistLogout(doFetch);
  }
  clearClientAuthState();
  const replace = opts?.replaceLocation ?? ((href) => window.location.replace(href));
  replace(CLIENT_LOGOUT_PATH);
}

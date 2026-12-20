import { apiSessionInit, prepareApiSession, xsrfHeadersFromCookie } from "@/lib/api";
import { clearAdminEntityCache } from "@/lib/admin/adminEntityCache";
import { getAdminQueryClient } from "@/lib/admin/adminQueryClient";
import { rememberCurrentUser } from "@/lib/auth/currentWorkspace";
import { clearAllAuthSessions, notifyAuthChanged } from "@/lib/auth/authSession";
import { getApiBase } from "@/lib/apiBase";
import { clearOnboardingDraft } from "@/lib/bookslot/onboardingDraft";
import { SALON_BRAND_COLORS_STORAGE_KEY, SALON_BRAND_VARS_STORAGE_KEY } from "@/lib/theme/salonAccent";

export const CLIENT_LOGOUT_PATH = "/auth/login";
export const AUTH_LOGOUT_PATH = "/api/auth/logout";

function persistLogout(
  doFetch: typeof fetch,
): void {
  const url = `${getApiBase()}${AUTH_LOGOUT_PATH}`;
  const init: RequestInit = {
    method: "POST",
    keepalive: true,
    body: "{}",
  };
  if (Object.keys(xsrfHeadersFromCookie()).length) {
    void doFetch(url, apiSessionInit(init));
    return;
  }
  void prepareApiSession(url, init).then((prepared) => doFetch(url, prepared));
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
  notifyAuthChanged("logout");
}

export function leaveAuthenticatedSession(opts?: {
  fetch?: typeof fetch;
  replaceLocation?: (href: string) => void;
}): void {
  const doFetch =
    opts && "fetch" in opts
      ? opts.fetch
      : typeof fetch === "function"
        ? fetch.bind(globalThis)
        : undefined;
  if (doFetch) {
    persistLogout(doFetch);
  }
  clearClientAuthState();
  const replace = opts?.replaceLocation ?? ((href) => window.location.replace(href));
  replace(CLIENT_LOGOUT_PATH);
}

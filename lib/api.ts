import { clearAllAuthSessions, readNamedCookie } from "@/lib/auth/authSession";

const CSRF_COOKIE = "XSRF-TOKEN";
const CSRF_HEADER = "X-XSRF-TOKEN";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const CSRF_SEED_PATH = "/api/v1/users/me";

const CSRF_IGNORED_EXACT = new Set([
  "/api/v1/stripe/webhook",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/password-reset/request",
  "/api/auth/captcha",
  "/api/auth/logout",
]);

let csrfSeedInFlight: Promise<void> | null = null;

function requestPathname(url: string): string {
  try {
    const parsed =
      url.startsWith("http://") || url.startsWith("https://") ? new URL(url) : new URL(url, "http://local.invalid");
    return parsed.pathname;
  } catch {
    return url.split("?")[0] || url;
  }
}

export function isCsrfIgnoredPath(url: string): boolean {
  const path = requestPathname(url);
  if (CSRF_IGNORED_EXACT.has(path)) return true;
  if (path.startsWith("/api/auth/captcha/")) return true;
  if (path.startsWith("/api/auth/email-verification")) return true;
  if (path.startsWith("/api/auth/phone-verification")) return true;
  return /^\/api\/auth\/oauth\/[^/]+\/(callback|start)$/.test(path);
}

async function handleUnauthorized() {
  if (typeof window === "undefined") return;
  clearAllAuthSessions();
  window.dispatchEvent(new CustomEvent("auth:changed"));
  window.location.replace("/auth/login");
}

export class AuthRedirectError extends Error {
  constructor() {
    super("AUTH_REDIRECT");
    this.name = "AuthRedirectError";
  }
}

export function isAuthRedirectError(err: unknown): boolean {
  if (err instanceof AuthRedirectError) return true;
  return (
    !!err &&
    typeof err === "object" &&
    "name" in err &&
    (err as { name?: string }).name === "AuthRedirectError"
  );
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly errorCode?: string;
  readonly retryAfterSeconds?: number;
  constructor(message: string, status: number, errorCode?: string, retryAfterSeconds?: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.errorCode = errorCode;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function looksLikeHtmlErrorBody(text: string): boolean {
  const trimmed = text.trimStart();
  if (!trimmed) return false;
  return (
    trimmed.startsWith("<!") ||
    trimmed.startsWith("<html") ||
    trimmed.startsWith("<HTML")
  );
}

function parseApiError(
  text: string,
  status: number,
  retryAfterHeader?: string | null,
): { message: string; errorCode?: string; retryAfterSeconds?: number } {
  const fallback = looksLikeHtmlErrorBody(text) ? `HTTP ${status}` : text || `HTTP ${status}`;
  try {
    const parsed = JSON.parse(fallback) as {
      message?: unknown;
      errorCode?: unknown;
      error?: unknown;
      retryAfterSeconds?: unknown;
    };
    const message = typeof parsed.message === "string" && parsed.message.trim() ? parsed.message : fallback;
    const errorCode =
      typeof parsed.errorCode === "string" && parsed.errorCode.trim()
        ? parsed.errorCode
        : typeof parsed.error === "string" && parsed.error.trim()
          ? parsed.error
          : undefined;
    const retryAfterSeconds =
      typeof parsed.retryAfterSeconds === "number" && Number.isFinite(parsed.retryAfterSeconds)
        ? Math.max(1, Math.ceil(parsed.retryAfterSeconds))
        : retryAfterHeader && Number.isFinite(Number(retryAfterHeader))
          ? Math.max(1, Math.ceil(Number(retryAfterHeader)))
          : undefined;
    return { message, errorCode, retryAfterSeconds };
  } catch {
    return { message: fallback };
  }
}

export function isMutatingHttpMethod(method?: string | null): boolean {
  return MUTATING_METHODS.has((method || "GET").toUpperCase());
}

export function xsrfHeadersFromCookie(cookieSource?: string | null): Record<string, string> {
  const token = readNamedCookie(CSRF_COOKIE, cookieSource);
  return token ? { [CSRF_HEADER]: token } : {};
}

/** Same-origin cookie session: credentials include, CSRF on mutations, never Authorization from JS. */
export function apiSessionInit(init?: RequestInit): RequestInit {
  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;
  const method = init?.method;
  return {
    ...init,
    credentials: "include",
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(isMutatingHttpMethod(method) ? xsrfHeadersFromCookie() : {}),
      ...(init?.headers || {}),
    },
  };
}

export async function ensureXsrfCookie(url: string, method?: string | null): Promise<void> {
  if (!isMutatingHttpMethod(method)) return;
  if (isCsrfIgnoredPath(url)) return;
  if (readNamedCookie(CSRF_COOKIE)) return;
  if (typeof fetch !== "function") return;

  if (!csrfSeedInFlight) {
    csrfSeedInFlight = (async () => {
      try {
        await fetch(CSRF_SEED_PATH, { method: "GET", credentials: "include" });
      } catch {
        /* seed is best-effort; mutation still runs */
      }
    })().finally(() => {
      csrfSeedInFlight = null;
    });
  }
  await csrfSeedInFlight;
}

export async function prepareApiSession(url: string, init?: RequestInit): Promise<RequestInit> {
  await ensureXsrfCookie(url, init?.method);
  return apiSessionInit(init);
}

export async function fetchJSON<T>(url: string, init?: RequestInit, skipAuthRedirect?: boolean): Promise<T> {
  const res = await fetch(url, await prepareApiSession(url, init));

  if (res.status === 401 && !skipAuthRedirect) {
    void handleUnauthorized();
    throw new AuthRedirectError();
  }

  if (!res.ok) {
    const text = await res.text().catch(() => `HTTP ${res.status}`);
    const parsed = parseApiError(text, res.status, res.headers.get("Retry-After"));
    throw new ApiRequestError(parsed.message, res.status, parsed.errorCode, parsed.retryAfterSeconds);
  }

  if (res.status === 204) return undefined as unknown as T;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json() as Promise<T>;
  return (await res.text()) as unknown as T;
}

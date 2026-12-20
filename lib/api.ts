import { clearAllAuthSessions, readNamedCookie } from "@/lib/auth/authSession";

const CSRF_COOKIE = "XSRF-TOKEN";
const CSRF_HEADER = "X-XSRF-TOKEN";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

async function handleUnauthorized() {
  if (typeof window === "undefined") return;
  clearAllAuthSessions();
  window.dispatchEvent(new CustomEvent("auth:changed"));
  window.location.replace("/auth/login");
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

function parseApiError(
  text: string,
  status: number,
  retryAfterHeader?: string | null,
): { message: string; errorCode?: string; retryAfterSeconds?: number } {
  const fallback = text || `HTTP ${status}`;
  try {
    const parsed = JSON.parse(fallback) as {
      message?: unknown;
      errorCode?: unknown;
      retryAfterSeconds?: unknown;
    };
    const message = typeof parsed.message === "string" && parsed.message.trim() ? parsed.message : fallback;
    const errorCode = typeof parsed.errorCode === "string" && parsed.errorCode.trim() ? parsed.errorCode : undefined;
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

export async function fetchJSON<T>(url: string, init?: RequestInit, skipAuthRedirect?: boolean): Promise<T> {
  const res = await fetch(url, apiSessionInit(init));

  if (res.status === 401 && !skipAuthRedirect) {
    void handleUnauthorized();
    throw new Error("Unauthorized");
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

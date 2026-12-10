import { clearAllAuthSessions, getBearerToken } from "@/lib/auth/authSession";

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

export async function fetchJSON<T>(url: string, init?: RequestInit, skipAuthRedirect?: boolean): Promise<T> {
  const token = typeof window !== "undefined" ? getBearerToken() : null;
  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;

  const res = await fetch(url, {
    ...init,
    headers: {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers || {}),
    },
    credentials: "include",
  });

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
import { clearAllAuthSessions, getBearerToken } from "@/lib/auth/authSession";

async function handleUnauthorized() {
  if (typeof window === "undefined") return;
  clearAllAuthSessions();
  window.dispatchEvent(new CustomEvent("auth:changed"));
  window.location.replace("/auth/login");
}

export class ApiRequestError extends Error {
  readonly status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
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
    throw new ApiRequestError(text || `HTTP ${res.status}`, res.status);
  }

  if (res.status === 204) return undefined as unknown as T;
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json() as Promise<T>;
  return (await res.text()) as unknown as T;
}
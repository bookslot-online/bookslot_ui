/** Match `next.config.ts` rewrites (`127.0.0.1:9999`) to avoid localhost → ::1 connection issues. */
const LOCAL_API = "http://127.0.0.1:9999";

function configuredApiBase(): string | null {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  return configured ? configured.replace(/\/$/, "") : null;
}

/**
 * Browser-facing URLs stay same-origin `/api` (Next rewrites to Spring).
 * Cross-origin `NEXT_PUBLIC_API_BASE_URL` would drop the first-party `at` cookie.
 */
export function getApiBase(): string {
  if (typeof window !== "undefined") {
    return "";
  }
  return configuredApiBase() ?? "";
}

/** Absolute origin for server-side fetch. */
export function getServerApiBase(): string {
  return configuredApiBase() ?? LOCAL_API;
}

/** Build an API URL that stays same-origin in the browser. */
export function apiUrl(path: string): URL {
  const configured = configuredApiBase();
  const origin =
    configured ??
    (typeof globalThis.location?.origin === "string" ? globalThis.location.origin : LOCAL_API);
  return new URL(path, `${origin}/`);
}

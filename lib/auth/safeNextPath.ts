const DEFAULT_NEXT = "/onboarding";

const ALLOWED_NEXT = /^\/(onboarding|admin|claim|auth)(\/|$)/;

/** Same-origin path only (`/foo`, not `//host` or absolute URLs). */
export function safeNextPath(raw: string | null | undefined, fallback = DEFAULT_NEXT): string {
  if (!raw) return fallback;
  if (!/^\/(?!\/)/.test(raw)) return fallback;
  if (raw === "/") return raw;
  if (!ALLOWED_NEXT.test(raw)) return fallback;
  return raw;
}

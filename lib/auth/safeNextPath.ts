const DEFAULT_NEXT = "/onboarding";

/** Same-origin path only (`/foo`, not `//host` or absolute URLs). */
export function safeNextPath(raw: string | null | undefined, fallback = DEFAULT_NEXT): string {
  if (!raw) return fallback;
  if (!/^\/(?!\/)/.test(raw)) return fallback;
  return raw;
}

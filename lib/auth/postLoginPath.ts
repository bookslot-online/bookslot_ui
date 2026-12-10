import { hasPlatformAdminAccess } from "@/lib/auth/jwtRoles";
import { readWorkspaceIdFromToken } from "@/lib/auth/jwtWorkspace";
import { safeNextPath } from "@/lib/auth/safeNextPath";

const SITES = "/admin/platform/sites";
const CALENDAR = "/admin/calendar";
const ONBOARDING = "/onboarding";

/** Deep-link `next=` only when it is a real in-app destination, not home or auth. */
export function requestedPostLoginNext(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const path = safeNextPath(raw, "");
  if (!path || path === "/" || path.startsWith("/auth")) return null;
  return path;
}

/**
 * Where to send the user after a successful login.
 * Platform admins → client-sites queue. Owners without a workspace → onboarding. Else calendar.
 */
export function postLoginPath(accessToken: string, nextRaw?: string | null): string {
  const next = requestedPostLoginNext(nextRaw);
  if (hasPlatformAdminAccess(accessToken)) {
    if (next?.startsWith("/admin/platform")) return next;
    return SITES;
  }
  if (next?.startsWith("/claim/")) return next;
  if (!readWorkspaceIdFromToken(accessToken)) return ONBOARDING;
  return next ?? CALENDAR;
}

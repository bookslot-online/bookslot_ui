import { hasPlatformAdminRoles } from "@/lib/auth/jwtRoles";
import { safeNextPath } from "@/lib/auth/safeNextPath";

const SITES = "/admin/platform/sites";
const CALENDAR = "/admin/calendar";
const ONBOARDING = "/onboarding";

export type PostLoginSession = {
  roles?: string[] | null;
  workspaceId?: string | null;
};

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
export function postLoginPath(session: PostLoginSession, nextRaw?: string | null): string {
  const next = requestedPostLoginNext(nextRaw);
  const roles = session.roles ?? [];
  if (hasPlatformAdminRoles(roles)) {
    if (next?.startsWith("/admin/platform")) return next;
    return SITES;
  }
  if (next?.startsWith("/claim/")) return next;
  if (!session.workspaceId) return ONBOARDING;
  return next ?? CALENDAR;
}

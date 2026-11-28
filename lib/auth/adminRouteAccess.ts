import { isJwtExpired } from "@/lib/auth/jwtPayload";
import { hasSalonAdminAccess } from "@/lib/auth/jwtRoles";

export type AdminRouteAuthFailure = "unauthenticated" | "forbidden";

/**
 * Bookslot has no profile-setup / set-password gates. Admin only needs a live
 * JWT with a salon role — not sushi-style profileSetupComplete claims.
 */
export function adminRouteAuthFailure(
  token: string | null | undefined,
  nowMs: number = Date.now(),
): AdminRouteAuthFailure | null {
  if (!token || isJwtExpired(token, nowMs)) return "unauthenticated";
  if (!hasSalonAdminAccess(token)) return "forbidden";
  return null;
}

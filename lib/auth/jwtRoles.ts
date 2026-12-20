export function decodeJwtRoles(token: string | undefined | null): string[] {
  if (!token) return [];
  try {
    const part = token.split(".")[1];
    if (!part) return [];
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4;
    const padded = b64 + (pad === 0 ? "" : "=".repeat(4 - pad));
    const payload = JSON.parse(atob(padded)) as { roles?: unknown };
    const r = payload.roles;
    return Array.isArray(r) ? r.map(String) : [];
  } catch {
    return [];
  }
}

function normalizeRole(role: string): string {
  const normalized = String(role || "")
    .trim()
    .toUpperCase()
    .replace(/-/g, "_");
  return normalized.startsWith("ROLE_") ? normalized.slice(5) : normalized;
}

export function hasAnyRole(roles: string[], needed: string[]): boolean {
  const set = new Set(roles.map(normalizeRole));
  return needed.map(normalizeRole).some((n) => set.has(n));
}

const SALON_ROLES = ["SALON_OWNER", "SALON_ADMIN", "STAFF", "ADMIN", "SUPERADMIN"];
const PLATFORM_ROLES = ["ADMIN", "SUPERADMIN"];

export function hasSalonAdminRoles(roles: string[] | null | undefined): boolean {
  return hasAnyRole(roles ?? [], SALON_ROLES);
}

export function hasPlatformAdminRoles(roles: string[] | null | undefined): boolean {
  return hasAnyRole(roles ?? [], PLATFORM_ROLES);
}

export function hasSalonAdminAccess(token: string | null | undefined): boolean {
  return hasSalonAdminRoles(decodeJwtRoles(token));
}

export function hasPlatformAdminAccess(token: string | null | undefined): boolean {
  return hasPlatformAdminRoles(decodeJwtRoles(token));
}

/** Matches server `SalonAdminRoles.hasSalonAdminRole` for PUT /users/me email step-up. */
export function requiresEmailChangeStepUp(roles: string[] | null | undefined): boolean {
  return hasAnyRole(roles ?? [], ["SALON_OWNER", "SALON_ADMIN"]);
}
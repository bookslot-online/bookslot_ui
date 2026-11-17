import { getBearerToken } from "@/lib/auth/authSession";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const decoded = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/** Until JWT carries workspaceId, dev fallback from env or seed id. */
export function resolveAdminWorkspaceId(token: string | null | undefined): string {
  const payload = token ? decodeJwtPayload(token) : null;
  const fromJwt =
    (typeof payload?.workspaceId === "string" && payload.workspaceId) ||
    (typeof payload?.bookslotWorkspaceId === "string" && payload.bookslotWorkspaceId);
  if (fromJwt) return fromJwt;
  return process.env.NEXT_PUBLIC_DEV_WORKSPACE_ID ?? "ws_oksananails";
}

export function currentAdminWorkspaceId(): string {
  return resolveAdminWorkspaceId(getBearerToken());
}
import { getBearerToken } from "@/lib/auth/authSession";

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const b64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const pad = b64.length % 4;
    const padded = b64 + (pad === 0 ? "" : "=".repeat(4 - pad));
    const decoded = atob(padded);
    return JSON.parse(decoded) as Record<string, unknown>;
  } catch {
    return null;
  }
}

export function readWorkspaceIdFromToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  const fromJwt =
    (typeof payload?.workspaceId === "string" && payload.workspaceId) ||
    (typeof payload?.bookslotWorkspaceId === "string" && payload.bookslotWorkspaceId);
  return fromJwt || null;
}

export function resolveAdminWorkspaceId(token: string | null | undefined): string {
  return readWorkspaceIdFromToken(token) ?? "";
}

export function currentAdminWorkspaceId(): string {
  return resolveAdminWorkspaceId(getBearerToken());
}
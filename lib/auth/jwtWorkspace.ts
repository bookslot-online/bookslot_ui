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

export function readLocaleFromToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  const locale = payload?.locale;
  return typeof locale === "string" && locale.trim() ? locale : null;
}

export function readLocaleFromAuth(data: unknown, token?: string | null): string | null {
  if (data && typeof data === "object") {
    const rec = data as Record<string, unknown>;
    if (typeof rec.locale === "string" && rec.locale.trim()) return rec.locale;
    const user = rec.user;
    if (user && typeof user === "object") {
      const nested = (user as { locale?: unknown }).locale;
      if (typeof nested === "string" && nested.trim()) return nested;
    }
  }
  return readLocaleFromToken(token);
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

export function hostLabelFromWorkspaceId(workspaceId: string | null | undefined): string | null {
  if (!workspaceId || !workspaceId.startsWith("ws_")) return null;
  const label = workspaceId.slice(3);
  return label.length > 0 ? label : null;
}

export function readHostLabelFromToken(token: string | null | undefined): string | null {
  if (!token) return null;
  const payload = decodeJwtPayload(token);
  const claim = payload?.hostLabel;
  if (typeof claim === "string" && claim.trim()) return claim.trim();
  return hostLabelFromWorkspaceId(readWorkspaceIdFromToken(token));
}

export function currentHostLabel(): string | null {
  return readHostLabelFromToken(getBearerToken());
}
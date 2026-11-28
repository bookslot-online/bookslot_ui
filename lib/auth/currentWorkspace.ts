import { getBearerToken } from "@/lib/auth/authSession";
import { hasPlatformAdminAccess } from "@/lib/auth/jwtRoles";
import { readHostLabelFromToken, resolveAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import {
  resolveSupportWorkspaceId,
  type Kv,
} from "@/lib/bookslot/platformSupportWorkspace";

export function resolveCurrentAdminWorkspaceId(opts: {
  jwtWorkspaceId: string;
  isPlatformAdmin: boolean;
  search: string | URLSearchParams | null | undefined;
  storage: Kv | null;
}): string {
  if (opts.isPlatformAdmin && opts.storage) {
    const support = resolveSupportWorkspaceId({
      isPlatformAdmin: true,
      search: opts.search,
      storage: opts.storage,
    });
    if (support) return support;
  }
  return opts.jwtWorkspaceId;
}

export function hasPinnedSupportWorkspace(opts: {
  isPlatformAdmin: boolean;
  search: string | URLSearchParams | null | undefined;
  storage: Kv | null;
}): boolean {
  if (!opts.storage) return false;
  return Boolean(
    resolveSupportWorkspaceId({
      isPlatformAdmin: opts.isPlatformAdmin,
      search: opts.search,
      storage: opts.storage,
    }),
  );
}

export function currentAdminWorkspaceId(): string {
  const token = getBearerToken();
  return resolveCurrentAdminWorkspaceId({
    jwtWorkspaceId: resolveAdminWorkspaceId(token),
    isPlatformAdmin: hasPlatformAdminAccess(token),
    search: typeof window !== "undefined" ? window.location.search : "",
    storage: typeof window !== "undefined" ? window.sessionStorage : null,
  });
}

export function currentHostLabel(): string | null {
  return readHostLabelFromToken(getBearerToken());
}

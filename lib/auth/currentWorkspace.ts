import { hasPlatformAdminRoles } from "@/lib/auth/jwtRoles";
import { reconcileHostLabel } from "@/lib/bookslot/reconcileHostLabel";
import {
  resolveSupportWorkspaceId,
  type Kv,
} from "@/lib/bookslot/platformSupportWorkspace";
import type { SanitizedUser } from "@/lib/users/meApi";

let currentUser: SanitizedUser | null = null;

export function rememberCurrentUser(user: SanitizedUser | null): void {
  currentUser = user;
}

export function readCurrentUser(): SanitizedUser | null {
  return currentUser;
}

export function workspaceIdFromUserParameters(
  parameters?: Record<string, unknown> | null,
): string {
  if (!parameters) return "";
  const raw = parameters.workspaceId ?? parameters.bookslotWorkspaceId;
  return typeof raw === "string" && raw.trim() ? raw.trim() : "";
}

export function workspaceIdFromUser(user: SanitizedUser | null | undefined): string {
  return workspaceIdFromUserParameters(user?.parameters);
}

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
  const user = readCurrentUser();
  return resolveCurrentAdminWorkspaceId({
    jwtWorkspaceId: workspaceIdFromUser(user),
    isPlatformAdmin: hasPlatformAdminRoles(user?.roles),
    search: typeof window !== "undefined" ? window.location.search : "",
    storage: typeof window !== "undefined" ? window.sessionStorage : null,
  });
}

export function currentHostLabel(): string | null {
  const user = readCurrentUser();
  const workspaceId = workspaceIdFromUser(user);
  const parameterHost =
    typeof user?.parameters?.hostLabel === "string" ? user.parameters.hostLabel : null;
  return reconcileHostLabel(workspaceId, parameterHost);
}

export function subscribeSessionUser(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener("auth:changed", onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener("auth:changed", onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

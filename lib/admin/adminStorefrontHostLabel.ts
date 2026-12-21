import { reconcileHostLabel } from "@/lib/bookslot/reconcileHostLabel";
import type { WorkspaceAdminDto } from "@/lib/bookslot/workspaceAdminApi";
import type { SanitizedUser } from "@/lib/users/meApi";

/** Host label for “View my site” — admin API wins, then id suffix over stale parameters. */
export function resolveAdminStorefrontHostLabel(opts: {
  workspace?: WorkspaceAdminDto | null;
  user?: SanitizedUser | null;
  workspaceId?: string | null;
}): string | null {
  const fromApi = opts.workspace?.hostLabel?.trim();
  if (fromApi) return fromApi;
  const parameterHost =
    typeof opts.user?.parameters?.hostLabel === "string" ? opts.user.parameters.hostLabel : null;
  return reconcileHostLabel(opts.workspaceId, parameterHost);
}
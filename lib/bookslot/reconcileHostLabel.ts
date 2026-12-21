import { hostLabelFromWorkspaceId } from "@/lib/auth/jwtWorkspace";

/**
 * Prefer the workspace id suffix when an explicit host label drifted (stale JWT / user.parameters).
 */
export function reconcileHostLabel(
  workspaceId: string | null | undefined,
  explicitHostLabel: string | null | undefined,
): string | null {
  const fromId = hostLabelFromWorkspaceId(workspaceId);
  const explicit = explicitHostLabel?.trim() || null;
  if (fromId && explicit && explicit !== fromId) return fromId;
  return explicit || fromId;
}
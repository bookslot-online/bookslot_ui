export function shouldRedirectAdminToOnboarding(
  hydrated: boolean,
  workspaceId: string | null | undefined,
  hasSession = true,
  isPlatformAdmin = false,
): boolean {
  if (isPlatformAdmin) return false;
  return hydrated && hasSession && !workspaceId;
}

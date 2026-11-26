export function shouldRedirectAdminToOnboarding(
  hydrated: boolean,
  workspaceId: string | null | undefined,
): boolean {
  return hydrated && !workspaceId;
}

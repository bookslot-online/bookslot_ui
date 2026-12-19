export const ADMIN_QUERY_STALE_MS = 60_000;

export function adminWorkspaceQueryKey(workspaceId: string) {
  return ["bookslot", "workspace", workspaceId] as const;
}

export function adminTreatmentsQueryKey(workspaceId: string) {
  return ["bookslot", "treatments", workspaceId] as const;
}

export function adminPatronsQueryKey(workspaceId: string) {
  return ["bookslot", "patrons", workspaceId] as const;
}

export function adminSettingsQueryKey(workspaceId: string) {
  return ["bookslot", "settings", workspaceId] as const;
}

export function adminBillingQueryKey(workspaceId: string) {
  return ["bookslot", "billing", workspaceId] as const;
}

export function adminTreatmentsEntityKey(workspaceId: string): string {
  return `treatments:${workspaceId}`;
}

export function adminPatronsEntityKey(workspaceId: string): string {
  return `patrons:${workspaceId}`;
}

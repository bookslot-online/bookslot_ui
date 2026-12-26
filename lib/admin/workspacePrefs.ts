/** Browser-only prefs for modules not yet backed by Mongo (campaigns, vouchers, etc.). */

export type WorkspacePrefs = {
  bookingLeadDays?: number;
  reminderHoursBefore?: number;
  allowGuestCancel?: boolean;
  vouchers?: { id: string; code: string; amountCzk: number; active: boolean }[];
  hotSlots?: { id: string; startsAt: string; discountPercent: number; published: boolean }[];
  winBackDays?: number;
  notificationLog?: { id: string; channel: string; message: string; at: string }[];
  noShowFeePercent?: number;
  pointsPerVisit?: number;
  channels?: Record<string, boolean>;
  integrations?: Record<string, boolean>;
  taxPercent?: number;
};

function key(workspaceId: string) {
  return `bookslot_prefs_${workspaceId}`;
}

export function loadWorkspacePrefs(workspaceId: string): WorkspacePrefs {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(key(workspaceId));
    return raw ? (JSON.parse(raw) as WorkspacePrefs) : {};
  } catch {
    return {};
  }
}

export function saveWorkspacePrefs(workspaceId: string, prefs: WorkspacePrefs) {
  if (typeof window === "undefined") return;
  localStorage.setItem(key(workspaceId), JSON.stringify(prefs));
}
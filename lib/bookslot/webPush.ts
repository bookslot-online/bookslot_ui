export const PUSH_PROMPT_LATER_KEY = "bookslot.pushPrompt.later";
export const BOOKSLOT_PUSH_SW = "/bookslot-push-sw.js";

export type PushPermissionState = NotificationPermission | "unsupported";

export type PushSubscribeSource = {
  endpoint?: string;
  keys?: { p256dh?: string; auth?: string };
  p256dh?: string;
  auth?: string;
};

export type PushSubscribeBody = {
  workspaceId: string;
  endpoint: string;
  keys: { p256dh: string; auth: string };
};

export function pushPromptLaterKey(): string {
  return PUSH_PROMPT_LATER_KEY;
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

export function pushSubscribeBody(workspaceId: string, subscription: PushSubscribeSource): PushSubscribeBody {
  return {
    workspaceId,
    endpoint: subscription.endpoint ?? "",
    keys: {
      p256dh: subscription.keys?.p256dh ?? subscription.p256dh ?? "",
      auth: subscription.keys?.auth ?? subscription.auth ?? "",
    },
  };
}

/** First snapshot is the baseline; later additions are new bookings to alert on. */
export function newPendingReservationIds(previous: string[] | null, next: string[]): string[] {
  if (previous == null) return [];
  const seen = new Set(previous);
  return next.filter((id) => !seen.has(id));
}

/** Page-level OS banner only if this browser cannot receive web push. */
export function shouldShowLocalOsAlert(state: {
  permission: PushPermissionState;
  hasPushSubscription: boolean;
}): boolean {
  return state.permission === "granted" && !state.hasPushSubscription;
}

export function bookingNotificationTag(calendarUrl: string): string {
  try {
    const url = new URL(calendarUrl, "http://localhost");
    const event = url.searchParams.get("event");
    return event ? `bookslot-${event}` : "bookslot-new-booking";
  } catch {
    return "bookslot-new-booking";
  }
}

export function shouldShowPushPrompt(state: {
  permission: PushPermissionState;
  dismissedThisSession: boolean;
  subscribed?: boolean;
  /** Undefined until GET /push-subscriptions finishes — keep the strip hidden. */
  accountHasSubscription?: boolean;
}): boolean {
  if (state.dismissedThisSession) return false;
  if (state.accountHasSubscription !== false) return false;
  if (state.permission === "denied" || state.permission === "unsupported") return false;
  if (state.permission === "granted" && state.subscribed) return false;
  return state.permission === "default" || state.permission === "granted";
}

export function shouldRegisterPushServiceWorker(pathname: string): boolean {
  const path = (pathname.split("?")[0] ?? "").replace(/\/$/, "") || "/";
  return path === "/admin/calendar" || path === "/admin/account";
}

export function readNotificationPermission(): PushPermissionState {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}

export function readPushPromptLater(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(pushPromptLaterKey()) === "1";
  } catch {
    return false;
  }
}

export function writePushPromptLater(dismissed: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (dismissed) window.sessionStorage.setItem(pushPromptLaterKey(), "1");
    else window.sessionStorage.removeItem(pushPromptLaterKey());
  } catch {
    /* sessionStorage blocked */
  }
}

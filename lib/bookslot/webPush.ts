import { isInAppBrowser } from "@/lib/bookslot/inAppBrowser";

export const PUSH_PROMPT_LATER_KEY = "bookslot.pushPrompt.later";
export const BOOKSLOT_PUSH_SW = "/bookslot-push-sw.js";

export type PushPermissionState = NotificationPermission | "unsupported";

export type WebPushRuntimeKind = "supported" | "ios-safari-needs-home-screen" | "browser-blocked";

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

export function vapidKeyForSubscribe(base64String: string): ArrayBuffer {
  const bytes = urlBase64ToUint8Array(base64String);
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

export function arrayBufferToUrlBase64(buffer: ArrayBuffer | null): string {
  if (!buffer) return "";
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

export type BrowserPushSubscription = {
  endpoint?: string;
  toJSON: () => PushSubscribeSource;
  getKey: (name: "p256dh" | "auth") => ArrayBuffer | null;
};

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

function nonBlankPushKey(value: string | undefined | null): string {
  return value?.trim() ?? "";
}

export function pushSubscribeBodyFromBrowser(
  workspaceId: string,
  subscription: BrowserPushSubscription,
): PushSubscribeBody {
  const json = subscription.toJSON();
  const p256dh =
    nonBlankPushKey(arrayBufferToUrlBase64(subscription.getKey("p256dh"))) ||
    nonBlankPushKey(json.keys?.p256dh) ||
    nonBlankPushKey(json.p256dh);
  const auth =
    nonBlankPushKey(arrayBufferToUrlBase64(subscription.getKey("auth"))) ||
    nonBlankPushKey(json.keys?.auth) ||
    nonBlankPushKey(json.auth);
  return pushSubscribeBody(workspaceId, {
    endpoint: json.endpoint ?? subscription.endpoint ?? "",
    keys: { p256dh, auth },
  });
}

export function shouldTreatPushAsEnabled(
  permission: PushPermissionState,
  subscribeOk: boolean,
): boolean {
  return permission === "granted" && subscribeOk;
}

/** First snapshot is the baseline; later additions are new bookings to alert on. */
export function newPendingReservationIds(previous: string[] | null, next: string[]): string[] {
  if (previous == null) return [];
  const seen = new Set(previous);
  return next.filter((id) => !seen.has(id));
}

/** Calendar browsing must not spawn OS banners; new bookings alert only via web push. */
export function shouldShowLocalOsAlert(_state: {
  permission: PushPermissionState;
  hasPushSubscription: boolean;
}): boolean {
  return false;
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

export function isDuckDuckGoUserAgent(ua: string | null | undefined): boolean {
  return /DuckDuckGo/i.test(ua ?? "");
}

export function isIosDevice(ua: string, maxTouchPoints = 0): boolean {
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && maxTouchPoints > 1;
}

export function isIosSafariBrowser(ua: string): boolean {
  if (/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua)) return false;
  return /Safari/i.test(ua) && /Version\//i.test(ua);
}

function currentUserAgent(): string {
  if (typeof navigator === "undefined") return "";
  return navigator.userAgent ?? "";
}

function pushApisPresent(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof Notification === "undefined") return false;
  if (!("serviceWorker" in navigator)) return false;
  if (!("PushManager" in window)) return false;
  return true;
}

export function isStandaloneDisplay(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { standalone?: boolean };
  if (nav.standalone === true) return true;
  try {
    if (window.matchMedia?.("(display-mode: standalone)").matches) return true;
    if (window.matchMedia?.("(display-mode: fullscreen)").matches) return true;
  } catch {
    /* matchMedia unavailable */
  }
  return false;
}

export function webPushRuntimeKind(): WebPushRuntimeKind {
  if (typeof window === "undefined") return "browser-blocked";
  const ua = currentUserAgent();
  const maxTouchPoints = typeof navigator !== "undefined" ? (navigator.maxTouchPoints ?? 0) : 0;
  if (isDuckDuckGoUserAgent(ua) || isInAppBrowser(ua)) return "browser-blocked";

  const ios = isIosDevice(ua, maxTouchPoints);
  const safari = isIosSafariBrowser(ua);
  const standalone = isStandaloneDisplay();

  if (ios && safari && !standalone) return "ios-safari-needs-home-screen";
  if (ios && !safari) return "browser-blocked";
  if (pushApisPresent()) return "supported";
  return "browser-blocked";
}

export function isWebPushRuntimeSupported(): boolean {
  return webPushRuntimeKind() === "supported";
}

export type PushPromptSurface =
  | "enable"
  | "failed"
  | "ios-home-screen"
  | "duckduckgo"
  | "browser-blocked";

export function pushPromptSurface(
  runtimeKind: WebPushRuntimeKind,
  options?: { subscribeFailed?: boolean; userAgent?: string },
): PushPromptSurface {
  if (options?.subscribeFailed && runtimeKind === "supported") return "failed";
  if (runtimeKind === "ios-safari-needs-home-screen") return "ios-home-screen";
  if (runtimeKind === "browser-blocked") {
    return isDuckDuckGoUserAgent(options?.userAgent ?? currentUserAgent()) ? "duckduckgo" : "browser-blocked";
  }
  return "enable";
}

export function shouldShowPushPrompt(state: {
  permission: PushPermissionState;
  dismissedThisSession: boolean;
  subscribed?: boolean;
  /** Kept for callers; another device must not hide this browser's prompt. */
  accountHasSubscription?: boolean;
  runtimeKind?: WebPushRuntimeKind;
}): boolean {
  if (state.dismissedThisSession) return false;
  if (state.permission === "denied") return false;
  if (
    state.runtimeKind === "ios-safari-needs-home-screen" ||
    state.runtimeKind === "browser-blocked" ||
    state.permission === "unsupported"
  ) {
    return true;
  }
  if (state.permission === "granted") {
    return state.subscribed === false;
  }
  return state.permission === "default";
}

export function shouldRegisterPushServiceWorker(pathname: string): boolean {
  const path = (pathname.split("?")[0] ?? "").replace(/\/$/, "") || "/";
  return path === "/admin" || path.startsWith("/admin/");
}

export function readNotificationPermission(): PushPermissionState {
  if (!isWebPushRuntimeSupported()) return "unsupported";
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

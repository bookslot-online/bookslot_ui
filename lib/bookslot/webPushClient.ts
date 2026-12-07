import { getBearerToken } from "@/lib/auth/authSession";
import { getApiBase } from "@/lib/apiBase";
import { fetchVapidPublicKey, savePushSubscription } from "@/lib/bookslot/webPushApi";
import {
  BOOKSLOT_PUSH_SW,
  isWebPushRuntimeSupported,
  pushSubscribeBodyFromBrowser,
  vapidKeyForSubscribe,
} from "@/lib/bookslot/webPush";

export const PUSH_SERVICE_WORKER_SCOPE = "/";

const subscribeInFlight = new Map<string, Promise<boolean>>();

export async function registerBookslotPushWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined") return null;
  if (!("serviceWorker" in navigator)) return null;
  await navigator.serviceWorker.register(BOOKSLOT_PUSH_SW, {
    scope: PUSH_SERVICE_WORKER_SCOPE,
    updateViaCache: "none",
  });
  const registration = await navigator.serviceWorker.ready;
  try {
    await registration.update();
  } catch {
    /* offline or HTTP cache blocked the update */
  }
  return navigator.serviceWorker.ready;
}

export async function ensureAdminPushSubscription(
  workspaceId: string,
  options?: { requestPermission?: boolean },
): Promise<boolean> {
  const key = `${workspaceId}:${options?.requestPermission ? "ask" : "quiet"}`;
  const existing = subscribeInFlight.get(key);
  if (existing) return existing;
  const pending = ensureAdminPushSubscriptionOnce(workspaceId, options).finally(() => {
    subscribeInFlight.delete(key);
  });
  subscribeInFlight.set(key, pending);
  return pending;
}

async function ensureAdminPushSubscriptionOnce(
  workspaceId: string,
  options?: { requestPermission?: boolean },
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!isWebPushRuntimeSupported()) {
    return false;
  }

  try {
    let permission = Notification.permission;
    if (options?.requestPermission && permission === "default") {
      permission = await Notification.requestPermission();
    }
    if (permission !== "granted") return false;
    if (!workspaceId) return false;
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      return false;
    }

    const registration = await registerBookslotPushWorker();
    if (!registration) return false;
    const publicKey = await fetchVapidPublicKey();
    if (!publicKey) {
      console.warn("Bookslot push subscribe failed: empty VAPID public key from API");
      return false;
    }

    const applicationServerKey = vapidKeyForSubscribe(publicKey);
    let subscription = await registration.pushManager.getSubscription();
    const jsonPreview = subscription ? pushSubscribeBodyFromBrowser(workspaceId, subscription) : null;
    const keysMissing = Boolean(subscription && (!jsonPreview?.keys.p256dh || !jsonPreview.keys.auth));
    if (subscription && keysMissing) {
      await subscription.unsubscribe().catch(() => undefined);
      subscription = null;
    }
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
    }
    const body = pushSubscribeBodyFromBrowser(workspaceId, subscription);
    if (!body.endpoint || !body.keys.p256dh || !body.keys.auth) {
      return false;
    }
    await savePushSubscription(body);
    let token = "";
    try {
      token = getBearerToken() ?? "";
    } catch {
      token = "";
    }
    registration.active?.postMessage({
      type: "bookslot:push-context",
      workspaceId,
      apiBase: getApiBase(),
      token,
      vapidPublicKey: publicKey,
    });
    return true;
  } catch (error) {
    console.warn("Bookslot push subscribe failed", error);
    return false;
  }
}

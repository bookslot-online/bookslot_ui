import { fetchVapidPublicKey, savePushSubscription } from "@/lib/bookslot/webPushApi";
import {
  BOOKSLOT_PUSH_SW,
  pushSubscribeBodyFromBrowser,
  vapidKeyForSubscribe,
} from "@/lib/bookslot/webPush";

export const PUSH_SERVICE_WORKER_SCOPE = "/";

let subscribeInFlight: Promise<boolean> | null = null;

export async function registerBookslotPushWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === "undefined") return null;
  if (!("serviceWorker" in navigator)) return null;
  const registration = await navigator.serviceWorker.register(BOOKSLOT_PUSH_SW, {
    scope: PUSH_SERVICE_WORKER_SCOPE,
    updateViaCache: "none",
  });
  try {
    await registration.update();
  } catch {
    /* offline or HTTP cache blocked the update */
  }
  const worker = registration.installing ?? registration.waiting ?? registration.active;
  if (worker && worker.state !== "activated") {
    await new Promise<void>((resolve) => {
      const done = () => {
        if (worker.state === "activated" || worker.state === "redundant") resolve();
      };
      worker.addEventListener("statechange", done);
      done();
    });
  }
  return registration;
}

export async function ensureAdminPushSubscription(
  workspaceId: string,
  options?: { requestPermission?: boolean },
): Promise<boolean> {
  if (!subscribeInFlight) {
    subscribeInFlight = ensureAdminPushSubscriptionOnce(workspaceId, options).finally(() => {
      subscribeInFlight = null;
    });
  }
  return subscribeInFlight;
}

async function ensureAdminPushSubscriptionOnce(
  workspaceId: string,
  options?: { requestPermission?: boolean },
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (typeof Notification === "undefined") {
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
    if (!publicKey) return false;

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
    return true;
  } catch (error) {
    console.warn("Bookslot push subscribe failed", error);
    return false;
  }
}

import { fetchVapidPublicKey, savePushSubscription } from "@/lib/bookslot/webPushApi";
import {
  BOOKSLOT_PUSH_SW,
  pushSubscribeBody,
  urlBase64ToUint8Array,
} from "@/lib/bookslot/webPush";

export const PUSH_SERVICE_WORKER_SCOPE = "/";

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
  return navigator.serviceWorker.ready;
}

export async function ensureAdminPushSubscription(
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

    const applicationServerKey = urlBase64ToUint8Array(publicKey) as BufferSource;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
    }
    const json = subscription.toJSON();
    await savePushSubscription(pushSubscribeBody(workspaceId, json));
    return true;
  } catch {
    return false;
  }
}

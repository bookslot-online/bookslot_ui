import { fetchVapidPublicKey, savePushSubscription } from "@/lib/bookslot/webPushApi";
import {
  BOOKSLOT_PUSH_SW,
  pushSubscribeBody,
  urlBase64ToUint8Array,
} from "@/lib/bookslot/webPush";

export const PUSH_SERVICE_WORKER_SCOPE = "/admin/";

export async function ensureAdminPushSubscription(
  workspaceId: string,
  options?: { requestPermission?: boolean },
): Promise<boolean> {
  if (!workspaceId) return false;
  if (typeof window === "undefined") return false;
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || typeof Notification === "undefined") {
    return false;
  }

  try {
    let permission = Notification.permission;
    if (options?.requestPermission && permission === "default") {
      permission = await Notification.requestPermission();
    }
    if (permission !== "granted") return false;

    const registration = await navigator.serviceWorker.register(BOOKSLOT_PUSH_SW, {
      scope: PUSH_SERVICE_WORKER_SCOPE,
    });
    await navigator.serviceWorker.ready;
    const publicKey = await fetchVapidPublicKey();
    if (!publicKey) return false;

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
    });
    const json = subscription.toJSON();
    await savePushSubscription(pushSubscribeBody(workspaceId, json));
    return true;
  } catch {
    return false;
  }
}

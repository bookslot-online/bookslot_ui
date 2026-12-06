import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";
import type { PushSubscribeBody } from "@/lib/bookslot/webPush";

const API_BASE = getApiBase();

export type PushSubscriptionDto = {
  id: string;
  userId?: string;
  workspaceId: string;
  endpoint: string;
  p256dh?: string;
  auth?: string;
  createdAt?: string;
};

export function vapidPublicKeyUrl(): string {
  return `${API_BASE}/api/v1/bookslot/admin/push-vapid-public-key`;
}

export function pushSubscriptionsUrl(): string {
  return `${API_BASE}/api/v1/bookslot/admin/push-subscriptions`;
}

export function pushSubscriptionUrl(id: string): string {
  return `${API_BASE}/api/v1/bookslot/admin/push-subscriptions/${encodeURIComponent(id)}`;
}

export async function fetchVapidPublicKey(): Promise<string> {
  const data = await fetchJSON<{ publicKey: string }>(vapidPublicKeyUrl());
  return data.publicKey ?? "";
}

export async function fetchPushSubscriptions(workspaceId: string): Promise<PushSubscriptionDto[]> {
  const url = `${pushSubscriptionsUrl()}?workspaceId=${encodeURIComponent(workspaceId)}`;
  return fetchJSON<PushSubscriptionDto[]>(url);
}

export async function savePushSubscription(body: PushSubscribeBody): Promise<PushSubscriptionDto> {
  return fetchJSON<PushSubscriptionDto>(pushSubscriptionsUrl(), {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export async function deletePushSubscription(id: string): Promise<void> {
  await fetchJSON<void>(pushSubscriptionUrl(id), { method: "DELETE" });
}

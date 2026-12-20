self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

const PUSH_CONTEXT_DB = "bookslot-push";
const PUSH_CONTEXT_STORE = "context";
const PUSH_CONTEXT_KEY = "current";

function openContextDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(PUSH_CONTEXT_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(PUSH_CONTEXT_STORE)) {
        request.result.createObjectStore(PUSH_CONTEXT_STORE);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function savePushContext(context) {
  const db = await openContextDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(PUSH_CONTEXT_STORE, "readwrite");
    tx.objectStore(PUSH_CONTEXT_STORE).put(context, PUSH_CONTEXT_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

async function loadPushContext() {
  const db = await openContextDb();
  const context = await new Promise((resolve, reject) => {
    const tx = db.transaction(PUSH_CONTEXT_STORE, "readonly");
    const request = tx.objectStore(PUSH_CONTEXT_STORE).get(PUSH_CONTEXT_KEY);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return context;
}

function arrayBufferToUrlBase64(buffer) {
  if (!buffer) return "";
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  const output = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    output[i] = rawData.charCodeAt(i);
  }
  return output;
}

function absoluteUrl(raw) {
  try {
    return new URL(raw || "/admin/calendar", self.registration.scope).href;
  } catch {
    return new URL("/admin/calendar", self.registration.scope).href;
  }
}

function calendarUrlFromNotification(notification, payload) {
  const fromPayload = payload && payload.url;
  const fromData = notification && notification.data && notification.data.url;
  if (fromPayload) return absoluteUrl(fromPayload);
  if (fromData) return absoluteUrl(fromData);
  const tag = notification && notification.tag;
  if (typeof tag === "string" && tag.startsWith("bookslot-") && tag !== "bookslot-new-booking") {
    return absoluteUrl("/admin/calendar?event=" + encodeURIComponent(tag.slice("bookslot-".length)) + "&filter=pending");
  }
  return absoluteUrl("/admin/calendar");
}

async function openCalendar(url) {
  const target = absoluteUrl(url);
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const origin = self.location.origin;
  for (const client of windows) {
    try {
      if (new URL(client.url).origin !== origin) continue;
      if (!new URL(client.url).pathname.startsWith("/admin")) continue;
    } catch {
      continue;
    }
    if ("focus" in client) {
      await client.focus();
    }
    if ("navigate" in client) {
      await client.navigate(target);
    } else {
      client.postMessage({ type: "bookslot:open", url: target });
    }
    return;
  }
  if (self.clients.openWindow) {
    return self.clients.openWindow(target);
  }
}

function parsePushPayload(event) {
  try {
    return event.data ? event.data.json() : {};
  } catch {
    return { body: event.data ? event.data.text() : "" };
  }
}

function showPushNotification(event) {
  const payload = parsePushPayload(event);
  const title = payload.title || "Вітаємо, у вас новий запис!";
  const body = payload.body || "Відкрийте календар щоб підтвердити резервацію";
  const data = { url: absoluteUrl(payload.url) };
  const tag = payload.tag || "bookslot-new-booking";
  const full = {
    body,
    icon: new URL("/brand/bookslot-mark.png", self.registration.scope).href,
    badge: new URL("/brand/bookslot-mark.png", self.registration.scope).href,
    data,
    tag,
    renotify: true,
    silent: false,
    requireInteraction: true,
  };
  return self.registration.showNotification(title, full).catch(() =>
    self.registration.showNotification(title, { body, data, tag, silent: false }),
  );
}

self.addEventListener("push", (event) => {
  event.waitUntil(showPushNotification(event));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = calendarUrlFromNotification(event.notification, null);
  event.waitUntil(openCalendar(url));
});

self.addEventListener("message", (event) => {
  const data = event.data;
  if (!data || data.type !== "bookslot:push-context") return;
  event.waitUntil(
    savePushContext({
      workspaceId: data.workspaceId || "",
      apiBase: data.apiBase || "",
      vapidPublicKey: data.vapidPublicKey || "",
    }),
  );
});

self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const context = await loadPushContext().catch(() => null);
      const applicationServerKey = context && context.vapidPublicKey
        ? urlBase64ToUint8Array(context.vapidPublicKey)
        : event.oldSubscription && event.oldSubscription.options
          ? event.oldSubscription.options.applicationServerKey
          : undefined;
      const subscription = await self.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
      if (context && context.workspaceId) {
        const json = subscription.toJSON ? subscription.toJSON() : {};
        const body = {
          workspaceId: context.workspaceId,
          endpoint: json.endpoint || subscription.endpoint,
          keys: {
            p256dh:
              arrayBufferToUrlBase64(subscription.getKey && subscription.getKey("p256dh")) ||
              (json.keys && json.keys.p256dh) ||
              "",
            auth:
              arrayBufferToUrlBase64(subscription.getKey && subscription.getKey("auth")) ||
              (json.keys && json.keys.auth) ||
              "",
          },
        };
        const headers = { "Content-Type": "application/json" };
        try {
          if (self.cookieStore) {
            const csrf = await self.cookieStore.get("XSRF-TOKEN");
            if (csrf && csrf.value) headers["X-XSRF-TOKEN"] = csrf.value;
          }
        } catch {
          /* Cookie Store API unavailable */
        }
        await fetch((context.apiBase || "") + "/api/v1/bookslot/admin/push-subscriptions", {
          method: "POST",
          credentials: "include",
          headers,
          body: JSON.stringify(body),
        });
      }
      const clients = await self.clients.matchAll({ includeUncontrolled: true, type: "window" });
      clients.forEach((client) => client.postMessage({ type: "bookslot:push-resubscribe" }));
    })().catch(() => undefined),
  );
});

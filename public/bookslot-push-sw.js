self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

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

function showPushNotification(event) {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }
  const title = payload.title || "Вітаємо, у вас новий запис!";
  const options = {
    body: payload.body || "Відкрийте календар щоб підтвердити резервацію",
    icon: new URL("/brand/bookslot-mark.png", self.registration.scope).href,
    badge: new URL("/brand/bookslot-mark.png", self.registration.scope).href,
    data: { url: absoluteUrl(payload.url) },
    tag: payload.tag || "bookslot-new-booking",
    renotify: true,
    silent: false,
    vibrate: [200, 100, 200],
  };
  if (payload.brand) {
    options.subtitle = payload.brand;
  }
  return self.registration.showNotification(title, options);
}

self.addEventListener("push", (event) => {
  event.waitUntil(showPushNotification(event));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = calendarUrlFromNotification(event.notification, null);
  event.waitUntil(openCalendar(url));
});

self.addEventListener("pushsubscriptionchange", (event) => {
  const options = event.oldSubscription && event.oldSubscription.options
    ? { userVisibleOnly: true, applicationServerKey: event.oldSubscription.options.applicationServerKey }
    : { userVisibleOnly: true };
  event.waitUntil(
    self.registration.pushManager
      .subscribe(options)
      .then(() => self.clients.matchAll({ includeUncontrolled: true, type: "window" }))
      .then((clients) => {
        clients.forEach((client) => client.postMessage({ type: "bookslot:push-resubscribe" }));
      })
      .catch(() => undefined),
  );
});

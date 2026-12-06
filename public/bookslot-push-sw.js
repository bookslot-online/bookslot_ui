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

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data ? event.data.text() : "" };
  }
  const title = payload.title || "Вітаємо, у вас новий запис!";
  const options = {
    body: payload.body || "Відкрийте календар щоб підтвердити резервацію",
    icon: "/brand/bookslot-mark.png",
    badge: "/brand/bookslot-mark.png",
    data: { url: absoluteUrl(payload.url) },
    tag: payload.tag || "bookslot-new-booking",
    renotify: true,
  };
  if (payload.brand) {
    options.subtitle = payload.brand;
  }
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = calendarUrlFromNotification(event.notification, null);
  event.waitUntil(openCalendar(url));
});

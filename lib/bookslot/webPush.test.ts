import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BOOKSLOT_PUSH_SW,
  newPendingReservationIds,
  bookingNotificationTag,
  shouldShowLocalOsAlert,
  pushPromptLaterKey,
  pushSubscribeBody,
  readPushPromptLater,
  shouldRegisterPushServiceWorker,
  shouldShowPushPrompt,
  urlBase64ToUint8Array,
  writePushPromptLater,
} from "./webPush";

describe("BOOKSLOT_PUSH_SW", () => {
  it("is a public root path, not under /salon", () => {
    expect(BOOKSLOT_PUSH_SW).toBe("/bookslot-push-sw.js");
    expect(BOOKSLOT_PUSH_SW.startsWith("/salon")).toBe(false);
  });
});

describe("urlBase64ToUint8Array", () => {
  it("decodes standard base64 application server keys", () => {
    expect(Array.from(urlBase64ToUint8Array("AQID"))).toEqual([1, 2, 3]);
  });

  it("decodes URL-safe base64 without padding", () => {
    expect(Array.from(urlBase64ToUint8Array("__8"))).toEqual([255, 255]);
  });
});

describe("pushSubscribeBody", () => {
  it("maps PushSubscription JSON plus workspaceId to nested keys", () => {
    expect(
      pushSubscribeBody("ws_1", {
        endpoint: "https://push.example/abc",
        keys: { p256dh: "p-key", auth: "a-key" },
      }),
    ).toEqual({
      workspaceId: "ws_1",
      endpoint: "https://push.example/abc",
      keys: { p256dh: "p-key", auth: "a-key" },
    });
  });

  it("accepts flat p256dh and auth from the browser payload", () => {
    expect(
      pushSubscribeBody("ws_2", {
        endpoint: "https://push.example/xyz",
        p256dh: "flat-p",
        auth: "flat-a",
      }),
    ).toEqual({
      workspaceId: "ws_2",
      endpoint: "https://push.example/xyz",
      keys: { p256dh: "flat-p", auth: "flat-a" },
    });
  });
});

describe("newPendingReservationIds", () => {
  it("returns ids that appeared after the first snapshot", () => {
    expect(newPendingReservationIds(null, ["a", "b"])).toEqual([]);
    expect(newPendingReservationIds(["a"], ["a", "b"])).toEqual(["b"]);
    expect(newPendingReservationIds(["a", "b"], ["b"])).toEqual([]);
  });
});

describe("shouldShowLocalOsAlert", () => {
  it("uses the page Notification only when this browser has no web-push subscription", () => {
    expect(shouldShowLocalOsAlert({ permission: "granted", hasPushSubscription: false })).toBe(true);
    expect(shouldShowLocalOsAlert({ permission: "granted", hasPushSubscription: true })).toBe(false);
    expect(shouldShowLocalOsAlert({ permission: "default", hasPushSubscription: false })).toBe(false);
  });
});

describe("bookingNotificationTag", () => {
  it("is stable per reservation so the same booking cannot stack", () => {
    expect(bookingNotificationTag("http://localhost:3000/admin/calendar?event=rsv_1&filter=pending")).toBe(
      "bookslot-rsv_1",
    );
    expect(bookingNotificationTag("/admin/calendar")).toBe("bookslot-new-booking");
  });
});

describe("shouldShowPushPrompt", () => {
  it("stays hidden until the account subscription list is known empty", () => {
    expect(shouldShowPushPrompt({ permission: "default", dismissedThisSession: false })).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "default",
        dismissedThisSession: false,
        accountHasSubscription: true,
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "default",
        dismissedThisSession: false,
        accountHasSubscription: false,
      }),
    ).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "granted",
        dismissedThisSession: false,
        subscribed: false,
        accountHasSubscription: false,
      }),
    ).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "granted",
        dismissedThisSession: false,
        subscribed: true,
        accountHasSubscription: false,
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "default",
        dismissedThisSession: true,
        accountHasSubscription: false,
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "denied",
        dismissedThisSession: false,
        accountHasSubscription: false,
      }),
    ).toBe(false);
  });
});

describe("shouldRegisterPushServiceWorker", () => {
  it("registers only on admin calendar and account, never public salon or register", () => {
    expect(shouldRegisterPushServiceWorker("/admin/calendar")).toBe(true);
    expect(shouldRegisterPushServiceWorker("/admin/calendar?filter=pending")).toBe(true);
    expect(shouldRegisterPushServiceWorker("/admin/account")).toBe(true);
    expect(shouldRegisterPushServiceWorker("/s/velvet")).toBe(false);
    expect(shouldRegisterPushServiceWorker("/")).toBe(false);
    expect(shouldRegisterPushServiceWorker("/auth/register")).toBe(false);
    expect(shouldRegisterPushServiceWorker("/auth/login")).toBe(false);
  });
});

describe("push prompt Later session flag", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("hides the strip for the rest of the session", () => {
    const store = new Map<string, string>();
    const sessionStorage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    };
    vi.stubGlobal("window", { sessionStorage });

    expect(readPushPromptLater()).toBe(false);
    writePushPromptLater(true);
    expect(store.get(pushPromptLaterKey())).toBe("1");
    expect(readPushPromptLater()).toBe(true);
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BOOKSLOT_PUSH_SW,
  newPendingReservationIds,
  arrayBufferToUrlBase64,
  bookingNotificationTag,
  shouldShowLocalOsAlert,
  pushPromptLaterKey,
  pushSubscribeBody,
  pushSubscribeBodyFromBrowser,
  shouldTreatPushAsEnabled,
  readPushPromptLater,
  shouldRegisterPushServiceWorker,
  shouldShowPushPrompt,
  isWebPushRuntimeSupported,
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

describe("pushSubscribeBodyFromBrowser", () => {
  it("fills keys from getKey when toJSON omits them", () => {
    const p256 = urlBase64ToUint8Array("p256");
    const auth = urlBase64ToUint8Array("auth");
    expect(
      pushSubscribeBodyFromBrowser("ws_1", {
        endpoint: "https://web.push.apple.com/phone",
        toJSON: () => ({ endpoint: "https://web.push.apple.com/phone" }),
        getKey: (name: string) => (name === "p256dh" ? p256.buffer : auth.buffer),
      }),
    ).toEqual({
      workspaceId: "ws_1",
      endpoint: "https://web.push.apple.com/phone",
      keys: {
        p256dh: arrayBufferToUrlBase64(p256.buffer),
        auth: arrayBufferToUrlBase64(auth.buffer),
      },
    });
  });

  it("uses getKey when toJSON().keys.p256dh is an empty string", () => {
    const p256 = urlBase64ToUint8Array("p256");
    const auth = urlBase64ToUint8Array("auth");
    expect(
      pushSubscribeBodyFromBrowser("ws_1", {
        endpoint: "https://web.push.apple.com/phone",
        toJSON: () => ({
          endpoint: "https://web.push.apple.com/phone",
          keys: { p256dh: "", auth: "" },
        }),
        getKey: (name: string) => (name === "p256dh" ? p256.buffer : auth.buffer),
      }),
    ).toEqual({
      workspaceId: "ws_1",
      endpoint: "https://web.push.apple.com/phone",
      keys: {
        p256dh: arrayBufferToUrlBase64(p256.buffer),
        auth: arrayBufferToUrlBase64(auth.buffer),
      },
    });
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
  it("never fires from browsing the calendar; only a new website booking may alert", () => {
    expect(shouldShowLocalOsAlert({ permission: "granted", hasPushSubscription: false })).toBe(false);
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

describe("shouldTreatPushAsEnabled", () => {
  it("is true only when permission is granted and subscribe succeeded", () => {
    expect(shouldTreatPushAsEnabled("granted", true)).toBe(true);
    expect(shouldTreatPushAsEnabled("granted", false)).toBe(false);
    expect(shouldTreatPushAsEnabled("default", true)).toBe(false);
    expect(shouldTreatPushAsEnabled("denied", true)).toBe(false);
    expect(shouldTreatPushAsEnabled("unsupported", true)).toBe(false);
  });
});

describe("shouldShowPushPrompt", () => {
  it("hides granted only when subscribed or subscribe is still in flight", () => {
    expect(shouldShowPushPrompt({ permission: "default", dismissedThisSession: false })).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "default",
        dismissedThisSession: false,
        accountHasSubscription: true,
      }),
    ).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "granted",
        dismissedThisSession: false,
        subscribed: false,
        accountHasSubscription: true,
      }),
    ).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "granted",
        dismissedThisSession: false,
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "granted",
        dismissedThisSession: false,
        subscribed: true,
        accountHasSubscription: true,
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "default",
        dismissedThisSession: true,
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "denied",
        dismissedThisSession: false,
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "unsupported",
        dismissedThisSession: false,
      }),
    ).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "unsupported",
        dismissedThisSession: true,
      }),
    ).toBe(false);
  });
});

describe("isWebPushRuntimeSupported", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is false when PushManager is missing (DuckDuckGo)", () => {
    vi.stubGlobal("window", { navigator: { serviceWorker: {} } });
    vi.stubGlobal("Notification", { permission: "default" });
    vi.stubGlobal("navigator", { serviceWorker: {} });
    expect(isWebPushRuntimeSupported()).toBe(false);
  });

  it("is false when the user agent is DuckDuckGo even if PushManager exists", () => {
    const PushManager = function PushManager() {};
    vi.stubGlobal("window", { PushManager, navigator: { serviceWorker: {}, userAgent: "Mozilla/5.0 DuckDuckGo/8" } });
    vi.stubGlobal("Notification", { permission: "default" });
    vi.stubGlobal("navigator", { serviceWorker: {}, userAgent: "Mozilla/5.0 DuckDuckGo/8" });
    vi.stubGlobal("PushManager", PushManager);
    expect(isWebPushRuntimeSupported()).toBe(false);
  });
});

describe("shouldRegisterPushServiceWorker", () => {
  it("registers on every admin screen so an installed app keeps a live worker", () => {
    expect(shouldRegisterPushServiceWorker("/admin")).toBe(true);
    expect(shouldRegisterPushServiceWorker("/admin/calendar")).toBe(true);
    expect(shouldRegisterPushServiceWorker("/admin/calendar?filter=pending")).toBe(true);
    expect(shouldRegisterPushServiceWorker("/admin/account")).toBe(true);
    expect(shouldRegisterPushServiceWorker("/admin/treatments")).toBe(true);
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

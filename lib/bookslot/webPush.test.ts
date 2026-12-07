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
  webPushRuntimeKind,
  pushPromptSurface,
  writePushPromptLater,
} from "./webPush";

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const IPHONE_CHROME =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1";
const IPHONE_DDG =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 DuckDuckGo/7 Safari/605.1.15";
const ANDROID_CHROME =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const ANDROID_DDG =
  "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 DuckDuckGo/5 Chrome/120.0.0.0 Mobile Safari/537.36";
const MAC_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15";
const INSTAGRAM_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0";

function stubPushRuntime(options: {
  userAgent: string;
  standalone?: boolean;
  displayMode?: "browser" | "standalone" | "fullscreen";
  apis?: boolean;
  maxTouchPoints?: number;
}) {
  const apis = options.apis ?? false;
  const PushManager = apis ? function PushManager() {} : undefined;
  const displayMode = options.displayMode ?? "browser";
  const navigator = {
    userAgent: options.userAgent,
    standalone: options.standalone ?? false,
    serviceWorker: apis ? {} : undefined,
    maxTouchPoints: options.maxTouchPoints ?? 0,
  };
  vi.stubGlobal("window", {
    PushManager,
    matchMedia: (query: string) => ({
      matches:
        (displayMode === "standalone" && query.includes("standalone")) ||
        (displayMode === "fullscreen" && query.includes("fullscreen")),
    }),
    navigator,
  });
  if (apis) {
    vi.stubGlobal("Notification", { permission: "default" });
    vi.stubGlobal("PushManager", PushManager);
  }
  vi.stubGlobal("navigator", navigator);
}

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
    expect(
      shouldShowPushPrompt({
        permission: "unsupported",
        dismissedThisSession: false,
        runtimeKind: "ios-safari-needs-home-screen",
      }),
    ).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "unsupported",
        dismissedThisSession: false,
        runtimeKind: "browser-blocked",
      }),
    ).toBe(true);
    expect(
      shouldShowPushPrompt({
        permission: "unsupported",
        dismissedThisSession: true,
        runtimeKind: "ios-safari-needs-home-screen",
      }),
    ).toBe(false);
    expect(
      shouldShowPushPrompt({
        permission: "denied",
        dismissedThisSession: false,
        runtimeKind: "supported",
      }),
    ).toBe(false);
  });
});

describe("webPushRuntimeKind", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("classifies iPhone Safari in a normal tab as needing Home Screen, not DuckDuckGo", () => {
    stubPushRuntime({ userAgent: IPHONE_SAFARI, standalone: false, apis: false });
    expect(webPushRuntimeKind()).toBe("ios-safari-needs-home-screen");
    expect(isWebPushRuntimeSupported()).toBe(false);
  });

  it("classifies iPhone Safari Home Screen with Push APIs as supported", () => {
    stubPushRuntime({ userAgent: IPHONE_SAFARI, standalone: true, apis: true });
    expect(webPushRuntimeKind()).toBe("supported");
    expect(isWebPushRuntimeSupported()).toBe(true);
  });

  it("classifies iPhone Safari Home Screen via display-mode standalone as supported", () => {
    stubPushRuntime({
      userAgent: IPHONE_SAFARI,
      standalone: false,
      displayMode: "standalone",
      apis: true,
    });
    expect(webPushRuntimeKind()).toBe("supported");
  });

  it("classifies Android Chrome with Push APIs as supported", () => {
    stubPushRuntime({ userAgent: ANDROID_CHROME, apis: true });
    expect(webPushRuntimeKind()).toBe("supported");
    expect(isWebPushRuntimeSupported()).toBe(true);
  });

  it("classifies macOS Safari with Push APIs as supported", () => {
    stubPushRuntime({ userAgent: MAC_SAFARI, apis: true });
    expect(webPushRuntimeKind()).toBe("supported");
  });

  it("blocks DuckDuckGo even when PushManager exists", () => {
    stubPushRuntime({ userAgent: ANDROID_DDG, apis: true });
    expect(webPushRuntimeKind()).toBe("browser-blocked");
    expect(isWebPushRuntimeSupported()).toBe(false);
  });

  it("blocks DuckDuckGo on iPhone instead of showing Safari Home Screen copy", () => {
    stubPushRuntime({ userAgent: IPHONE_DDG, standalone: false, apis: false });
    expect(webPushRuntimeKind()).toBe("browser-blocked");
  });

  it("blocks Chrome on iPhone because only the Safari Home Screen app can receive lock-screen push", () => {
    stubPushRuntime({ userAgent: IPHONE_CHROME, standalone: false, apis: false });
    expect(webPushRuntimeKind()).toBe("browser-blocked");
  });

  it("blocks Instagram in-app browser", () => {
    stubPushRuntime({ userAgent: INSTAGRAM_IPHONE, apis: false });
    expect(webPushRuntimeKind()).toBe("browser-blocked");
  });

  it("treats iPadOS desktop-UA Safari in a tab as needing Home Screen", () => {
    stubPushRuntime({
      userAgent: MAC_SAFARI,
      standalone: false,
      apis: false,
      maxTouchPoints: 5,
    });
    expect(webPushRuntimeKind()).toBe("ios-safari-needs-home-screen");
  });

  it("is false when PushManager is missing on a non-iOS-Safari desktop", () => {
    vi.stubGlobal("window", { navigator: { serviceWorker: {}, userAgent: "Mozilla/5.0 Chrome/120" } });
    vi.stubGlobal("Notification", { permission: "default" });
    vi.stubGlobal("navigator", { serviceWorker: {}, userAgent: "Mozilla/5.0 Chrome/120" });
    expect(isWebPushRuntimeSupported()).toBe(false);
    expect(webPushRuntimeKind()).toBe("browser-blocked");
  });
});

describe("pushPromptSurface", () => {
  it("does not use DuckDuckGo copy for iPhone Safari in a tab", () => {
    expect(pushPromptSurface("ios-safari-needs-home-screen", { userAgent: IPHONE_SAFARI })).toBe(
      "ios-home-screen",
    );
  });

  it("uses DuckDuckGo copy only when the UA is DuckDuckGo", () => {
    expect(pushPromptSurface("browser-blocked", { userAgent: ANDROID_DDG })).toBe("duckduckgo");
    expect(pushPromptSurface("browser-blocked", { userAgent: IPHONE_CHROME })).toBe("browser-blocked");
  });

  it("keeps Allow surface for Android Chrome", () => {
    expect(pushPromptSurface("supported", { userAgent: ANDROID_CHROME })).toBe("enable");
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

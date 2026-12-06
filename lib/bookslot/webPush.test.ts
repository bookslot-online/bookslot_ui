import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BOOKSLOT_PUSH_SW,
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

describe("shouldShowPushPrompt", () => {
  it("shows only while permission is default and Later was not chosen this session", () => {
    expect(shouldShowPushPrompt({ permission: "default", dismissedThisSession: false })).toBe(true);
    expect(shouldShowPushPrompt({ permission: "default", dismissedThisSession: true })).toBe(false);
    expect(shouldShowPushPrompt({ permission: "granted", dismissedThisSession: false })).toBe(false);
    expect(shouldShowPushPrompt({ permission: "denied", dismissedThisSession: false })).toBe(false);
    expect(shouldShowPushPrompt({ permission: "unsupported", dismissedThisSession: false })).toBe(false);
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

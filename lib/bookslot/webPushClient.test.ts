import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchVapidPublicKey = vi.fn();
const savePushSubscription = vi.fn();

vi.mock("./webPushApi", () => ({
  fetchVapidPublicKey: (...args: unknown[]) => fetchVapidPublicKey(...args),
  savePushSubscription: (...args: unknown[]) => savePushSubscription(...args),
}));

describe("ensureAdminPushSubscription", () => {
  const requestPermission = vi.fn();
  const installingSubscribe = vi.fn();
  const installingGetSubscription = vi.fn();
  const readySubscribe = vi.fn();
  const readyGetSubscription = vi.fn();
  const register = vi.fn();
  const postMessage = vi.fn();

  beforeEach(() => {
    requestPermission.mockReset();
    installingSubscribe.mockReset();
    installingGetSubscription.mockReset();
    readySubscribe.mockReset();
    readyGetSubscription.mockReset();
    register.mockReset();
    postMessage.mockReset();
    fetchVapidPublicKey.mockReset();
    savePushSubscription.mockReset();
    const Notification = {
      permission: "default" as NotificationPermission,
      requestPermission,
    };
    const PushManager = function PushManager() {};
    const installingRegistration = {
      pushManager: { subscribe: installingSubscribe, getSubscription: installingGetSubscription },
      update: vi.fn(async () => undefined),
      installing: { state: "installing", addEventListener: vi.fn() },
      waiting: null,
      active: null,
    };
    const readyRegistration = {
      pushManager: { subscribe: readySubscribe, getSubscription: readyGetSubscription },
      update: vi.fn(async () => undefined),
      active: { postMessage },
    };
    register.mockResolvedValue(installingRegistration);
    const navigator = {
      serviceWorker: {
        register,
        ready: Promise.resolve(readyRegistration),
      },
    };
    const localStorage = {
      getItem: () => "token",
      setItem: () => undefined,
      removeItem: () => undefined,
    };
    vi.stubGlobal("window", { Notification, PushManager, navigator, localStorage });
    vi.stubGlobal("Notification", Notification);
    vi.stubGlobal("PushManager", PushManager);
    vi.stubGlobal("navigator", navigator);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("asks the browser for notification permission even when workspaceId is still empty", async () => {
    requestPermission.mockResolvedValue("granted");
    const { ensureAdminPushSubscription } = await import("./webPushClient");
    await ensureAdminPushSubscription("", { requestPermission: true });
    expect(requestPermission).toHaveBeenCalledTimes(1);
  });

  it("does not call requestPermission when the runtime cannot subscribe", async () => {
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 DuckDuckGo/8",
      serviceWorker: { register, ready: Promise.resolve({}) },
    });
    vi.stubGlobal("window", {
      Notification: { permission: "default", requestPermission },
      PushManager: function PushManager() {},
      navigator: { userAgent: "Mozilla/5.0 DuckDuckGo/8", serviceWorker: { register } },
    });
    const { ensureAdminPushSubscription } = await import("./webPushClient");
    await expect(ensureAdminPushSubscription("ws_1", { requestPermission: true })).resolves.toBe(false);
    expect(requestPermission).not.toHaveBeenCalled();
  });

  it("subscribes on the controlling worker from serviceWorker.ready, not the installing registration", async () => {
    const Notification = window.Notification as { permission: NotificationPermission };
    Notification.permission = "granted";
    fetchVapidPublicKey.mockResolvedValue("BAAAAA");
    readyGetSubscription.mockResolvedValue({
      endpoint: "https://web.push.apple.com/phone",
      toJSON: () => ({
        endpoint: "https://web.push.apple.com/phone",
        keys: { p256dh: "p", auth: "a" },
      }),
      getKey: () => null,
    });
    const { ensureAdminPushSubscription } = await import("./webPushClient");
    await expect(ensureAdminPushSubscription("ws_1")).resolves.toBe(true);
    expect(register).toHaveBeenCalledWith("/bookslot-push-sw.js", { scope: "/", updateViaCache: "none" });
    expect(installingGetSubscription).not.toHaveBeenCalled();
    expect(readyGetSubscription).toHaveBeenCalledTimes(1);
    expect(readySubscribe).not.toHaveBeenCalled();
    expect(savePushSubscription).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      endpoint: "https://web.push.apple.com/phone",
      keys: { p256dh: "p", auth: "a" },
    });
    expect(postMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "bookslot:push-context",
        workspaceId: "ws_1",
        vapidPublicKey: "BAAAAA",
      }),
    );
  });
});

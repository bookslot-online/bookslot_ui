import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchVapidPublicKey = vi.fn();
const savePushSubscription = vi.fn();

vi.mock("./webPushApi", () => ({
  fetchVapidPublicKey: (...args: unknown[]) => fetchVapidPublicKey(...args),
  savePushSubscription: (...args: unknown[]) => savePushSubscription(...args),
}));

describe("ensureAdminPushSubscription", () => {
  const requestPermission = vi.fn();
  const subscribe = vi.fn();
  const getSubscription = vi.fn();
  const register = vi.fn();

  beforeEach(() => {
    requestPermission.mockReset();
    subscribe.mockReset();
    getSubscription.mockReset();
    register.mockReset();
    fetchVapidPublicKey.mockReset();
    savePushSubscription.mockReset();
    const Notification = {
      permission: "default" as NotificationPermission,
      requestPermission,
    };
    const PushManager = function PushManager() {};
    const registration = {
      pushManager: { subscribe, getSubscription },
      update: vi.fn(async () => undefined),
    };
    register.mockResolvedValue(registration);
    const navigator = {
      serviceWorker: {
        register,
        ready: Promise.resolve(registration),
      },
    };
    vi.stubGlobal("window", { Notification, PushManager, navigator });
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

  it("registers the root service worker without a cache-buster and reuses an existing subscription", async () => {
    const Notification = window.Notification as { permission: NotificationPermission };
    Notification.permission = "granted";
    fetchVapidPublicKey.mockResolvedValue("BAAAAA");
    getSubscription.mockResolvedValue({
      toJSON: () => ({
        endpoint: "https://web.push.apple.com/phone",
        keys: { p256dh: "p", auth: "a" },
      }),
    });
    const { ensureAdminPushSubscription } = await import("./webPushClient");
    await expect(ensureAdminPushSubscription("ws_1")).resolves.toBe(true);
    expect(register).toHaveBeenCalledWith("/bookslot-push-sw.js", { scope: "/", updateViaCache: "none" });
    expect(subscribe).not.toHaveBeenCalled();
    expect(savePushSubscription).toHaveBeenCalledWith({
      workspaceId: "ws_1",
      endpoint: "https://web.push.apple.com/phone",
      keys: { p256dh: "p", auth: "a" },
    });
  });
});

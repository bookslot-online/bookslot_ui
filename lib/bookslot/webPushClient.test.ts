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

  beforeEach(() => {
    requestPermission.mockReset();
    subscribe.mockReset();
    fetchVapidPublicKey.mockReset();
    savePushSubscription.mockReset();
    const Notification = {
      permission: "default" as NotificationPermission,
      requestPermission,
    };
    const PushManager = function PushManager() {};
    const navigator = {
      serviceWorker: {
        register: vi.fn(async () => ({
          pushManager: { subscribe },
        })),
        ready: Promise.resolve({ pushManager: { subscribe } }),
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
});

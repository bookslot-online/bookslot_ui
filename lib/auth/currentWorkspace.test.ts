import { describe, expect, it } from "vitest";
import { resolveCurrentAdminWorkspaceId } from "./currentWorkspace";
import { PLATFORM_SUPPORT_WS_KEY, type Kv } from "@/lib/bookslot/platformSupportWorkspace";

function mem(): Kv {
  const store: Record<string, string> = {};
  return {
    getItem: (k) => store[k] ?? null,
    setItem: (k, v) => {
      store[k] = v;
    },
    removeItem: (k) => {
      delete store[k];
    },
  };
}

describe("resolveCurrentAdminWorkspaceId", () => {
  it("lets platform admin query win over jwt", () => {
    const storage = mem();
    storage.setItem(PLATFORM_SUPPORT_WS_KEY, "ws_old");
    expect(
      resolveCurrentAdminWorkspaceId({
        jwtWorkspaceId: "ws_jwt",
        isPlatformAdmin: true,
        search: "workspaceId=ws_maria",
        storage,
      }),
    ).toBe("ws_maria");
  });

  it("keeps salon jwt even when query and storage are set", () => {
    const storage = mem();
    storage.setItem(PLATFORM_SUPPORT_WS_KEY, "ws_old");
    expect(
      resolveCurrentAdminWorkspaceId({
        jwtWorkspaceId: "ws_salon",
        isPlatformAdmin: false,
        search: "workspaceId=ws_maria",
        storage,
      }),
    ).toBe("ws_salon");
  });

  it("falls back to jwt when platform admin has no support workspace", () => {
    expect(
      resolveCurrentAdminWorkspaceId({
        jwtWorkspaceId: "ws_jwt",
        isPlatformAdmin: true,
        search: "",
        storage: mem(),
      }),
    ).toBe("ws_jwt");
  });
});

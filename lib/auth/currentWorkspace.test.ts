import { afterEach, describe, expect, it } from "vitest";
import {
  currentAdminWorkspaceId,
  currentHostLabel,
  hasPinnedSupportWorkspace,
  rememberCurrentUser,
  resolveCurrentAdminWorkspaceId,
  workspaceIdFromUserParameters,
} from "./currentWorkspace";
import { PLATFORM_SUPPORT_WS_KEY, type Kv } from "@/lib/bookslot/platformSupportWorkspace";
import type { SanitizedUser } from "@/lib/users/meApi";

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

  it("treats jwt salon workspace as not a pinned support workspace", () => {
    const storage = mem();
    expect(
      resolveCurrentAdminWorkspaceId({
        jwtWorkspaceId: "ws_own",
        isPlatformAdmin: true,
        search: "",
        storage,
      }),
    ).toBe("ws_own");
    expect(
      hasPinnedSupportWorkspace({
        isPlatformAdmin: true,
        search: "",
        storage,
      }),
    ).toBe(false);
  });

  it("treats query workspaceId as a pinned support workspace", () => {
    expect(
      hasPinnedSupportWorkspace({
        isPlatformAdmin: true,
        search: "workspaceId=ws_maria",
        storage: mem(),
      }),
    ).toBe(true);
  });
});

describe("workspaceIdFromUserParameters", () => {
  it("reads workspaceId from /users/me parameters, not a JWT", () => {
    expect(workspaceIdFromUserParameters({ workspaceId: "ws_studio", language: "uk" })).toBe("ws_studio");
    expect(workspaceIdFromUserParameters({ bookslotWorkspaceId: "ws_alt" })).toBe("ws_alt");
    expect(workspaceIdFromUserParameters({ language: "uk" })).toBe("");
    expect(workspaceIdFromUserParameters(undefined)).toBe("");
  });
});

describe("currentAdminWorkspaceId from /users/me", () => {
  afterEach(() => {
    rememberCurrentUser(null);
  });

  it("uses SanitizedUser roles and parameters.workspaceId", () => {
    const user: SanitizedUser = {
      login: "maria",
      email: "maria@example.com",
      firstName: "Maria",
      lastName: "Nails",
      active: true,
      roles: ["SALON_OWNER"],
      parameters: { workspaceId: "ws_studio" },
    };
    rememberCurrentUser(user);
    expect(currentAdminWorkspaceId()).toBe("ws_studio");
    expect(currentHostLabel()).toBe("studio");
  });

  it("ignores a stale parameters.hostLabel when workspaceId suffix differs", () => {
    rememberCurrentUser({
      login: "katka",
      email: "katka@example.com",
      firstName: "Katka",
      lastName: "N",
      active: true,
      roles: ["SALON_OWNER"],
      parameters: { workspaceId: "ws_katka-nails-cz", hostLabel: "katka-nails-ui" },
    });
    expect(currentHostLabel()).toBe("katka-nails-cz");
  });
});

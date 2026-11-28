import { describe, expect, it } from "vitest";
import {
  PLATFORM_SUPPORT_WS_KEY,
  clearSupportWorkspaceId,
  parseSupportWorkspaceQuery,
  platformStudioHref,
  readSupportWorkspaceId,
  resolveSupportWorkspaceId,
  writeSupportWorkspaceId,
} from "./platformSupportWorkspace";

function mem(): { store: Record<string, string>; kv: { getItem: (k: string) => string | null; setItem: (k: string, v: string) => void; removeItem: (k: string) => void } } {
  const store: Record<string, string> = {};
  return {
    store,
    kv: {
      getItem: (k) => store[k] ?? null,
      setItem: (k, v) => {
        store[k] = v;
      },
      removeItem: (k) => {
        delete store[k];
      },
    },
  };
}

describe("parseSupportWorkspaceQuery", () => {
  it("reads workspaceId", () => {
    expect(parseSupportWorkspaceQuery("workspaceId=ws_maria")).toBe("ws_maria");
    expect(parseSupportWorkspaceQuery(new URLSearchParams("workspaceId=ws_maria"))).toBe("ws_maria");
    expect(parseSupportWorkspaceQuery("")).toBe(null);
  });
});

describe("resolveSupportWorkspaceId", () => {
  it("ignores query and storage for salon owners", () => {
    const { kv } = mem();
    writeSupportWorkspaceId(kv, "ws_x");
    expect(
      resolveSupportWorkspaceId({ isPlatformAdmin: false, search: "workspaceId=ws_maria", storage: kv }),
    ).toBe(null);
  });
  it("prefers query then storage for platform admin", () => {
    const { kv } = mem();
    writeSupportWorkspaceId(kv, "ws_old");
    expect(
      resolveSupportWorkspaceId({ isPlatformAdmin: true, search: "workspaceId=ws_maria", storage: kv }),
    ).toBe("ws_maria");
    expect(readSupportWorkspaceId(kv)).toBe("ws_maria");
    expect(resolveSupportWorkspaceId({ isPlatformAdmin: true, search: "", storage: kv })).toBe("ws_maria");
    clearSupportWorkspaceId(kv);
    expect(readSupportWorkspaceId(kv)).toBe(null);
    expect(PLATFORM_SUPPORT_WS_KEY).toBe("bookslot.platformSupportWorkspaceId");
  });
});

describe("platformStudioHref", () => {
  it("opens calendar with encoded workspaceId", () => {
    expect(platformStudioHref("ws_maria")).toBe("/admin/calendar?workspaceId=ws_maria");
  });
});

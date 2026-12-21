import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const headerStore = new Map<string, string>();

vi.mock("next/headers", () => ({
  headers: async () => ({
    get: (name: string) => headerStore.get(name.toLowerCase()) ?? null,
  }),
}));

describe("fetchWorkspaceByHost", () => {
  beforeEach(() => {
    headerStore.clear();
    headerStore.set("host", "velvetnails.bookslot.online");
    headerStore.set("x-forwarded-proto", "https");
    headerStore.set("user-agent", "Mozilla/5.0 BookslotTest");
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    delete process.env.API_PROXY_ORIGIN;
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("loads the workspace through the tenant /api rewrite instead of the Cloudflare API host", async () => {
    const fetchFn = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      expect(url).toBe(
        "https://velvetnails.bookslot.online/api/v1/bookslot/public/workspaces/by-host/velvetnails",
      );
      expect(url).not.toContain("api.bookslot.online");
      return new Response(JSON.stringify({ id: "ws_demo", hostLabel: "velvetnails" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    });
    vi.stubGlobal("fetch", fetchFn);

    const { fetchWorkspaceByHost } = await import("./publicApi");
    await expect(fetchWorkspaceByHost("velvetnails")).resolves.toMatchObject({
      id: "ws_demo",
      hostLabel: "velvetnails",
    });
    const init = fetchFn.mock.calls[0]?.[1] as RequestInit;
    expect(init.headers).toMatchObject({
      Accept: "application/json",
      "User-Agent": "Mozilla/5.0 BookslotTest",
    });
  });

  it("returns null on a Cloudflare challenge HTML 403 instead of throwing", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response("<!DOCTYPE html><title>Just a moment...</title>", {
          status: 403,
          headers: { "content-type": "text/html; charset=UTF-8" },
        }),
      ),
    );

    const { fetchWorkspaceByHost } = await import("./publicApi");
    await expect(fetchWorkspaceByHost("katka-nails-cz")).resolves.toBeNull();
  });
});

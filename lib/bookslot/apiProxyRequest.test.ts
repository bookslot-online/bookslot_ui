import { afterEach, describe, expect, it, vi } from "vitest";
import { BOOKSLOT_SERVER_FETCH_USER_AGENT } from "./serverFetchUserAgent";

describe("proxySpringApiRequest", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
    vi.resetModules();
  });

  it("forwards a browser User-Agent and adds fallback when missing", async () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    const fetchFn = vi.fn(async () =>
      new Response("{}", { status: 200, headers: { "content-type": "application/json" } }),
    );
    vi.stubGlobal("fetch", fetchFn);

    const { proxySpringApiRequest } = await import("./apiProxyRequest");
    const req = new Request("https://www.bookslot.online/api/v1/ping", {
      headers: { Accept: "application/json" },
    });
    await proxySpringApiRequest(req, ["v1", "ping"]);

    const init = fetchFn.mock.calls[0]?.[1] as RequestInit;
    const headers = init.headers as Headers;
    expect(headers.get("user-agent")).toBe(BOOKSLOT_SERVER_FETCH_USER_AGENT);
    expect(String(fetchFn.mock.calls[0]?.[0])).toBe("https://api.bookslot.online/api/v1/ping");
  });
});
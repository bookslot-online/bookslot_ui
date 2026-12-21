import { afterEach, describe, expect, it, vi } from "vitest";
import { resolveServerApiBase } from "./apiBase";

describe("getApiBase", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllGlobals();
  });

  it("keeps browser fetches same-origin so the session cookie is first-party", async () => {
    vi.stubGlobal("window", { location: { origin: "https://bookslot.online" } });
    const previous = process.env.NEXT_PUBLIC_API_BASE_URL;
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    const { getApiBase } = await import("./apiBase");
    expect(getApiBase()).toBe("");
    if (previous === undefined) {
      delete process.env.NEXT_PUBLIC_API_BASE_URL;
    } else {
      process.env.NEXT_PUBLIC_API_BASE_URL = previous;
    }
  });
});

describe("resolveServerApiBase", () => {
  const tenant = {
    requestHost: "katka-nails-cz.bookslot.online",
    requestProto: "https",
    platformRootDomain: "bookslot.online",
  };

  it("uses platform apex /api instead of orange-cloud API or tenant host on production", () => {
    expect(
      resolveServerApiBase({
        ...tenant,
        publicApiBase: "https://api.bookslot.online",
      }),
    ).toBe("https://www.bookslot.online");
  });

  it("uses API_PROXY_ORIGIN when it is not the Cloudflare API hostname", () => {
    expect(
      resolveServerApiBase({
        ...tenant,
        apiProxyOrigin: "https://bookslot-api.up.railway.app",
        publicApiBase: "https://api.bookslot.online",
      }),
    ).toBe("https://bookslot-api.up.railway.app");
  });

  it("ignores API_PROXY_ORIGIN when it is the orange-cloud API host", () => {
    expect(
      resolveServerApiBase({
        ...tenant,
        apiProxyOrigin: "https://api.bookslot.online/",
        publicApiBase: "https://api.bookslot.online",
      }),
    ).toBe("https://www.bookslot.online");
  });

  it("falls back to platform apex when orange-cloud API and there is no request host", () => {
    expect(
      resolveServerApiBase({
        publicApiBase: "https://api.bookslot.online",
        platformRootDomain: "bookslot.online",
      }),
    ).toBe("https://www.bookslot.online");
  });

  it("uses local Spring for *.localhost instead of fetching the tenant hostname", () => {
    expect(
      resolveServerApiBase({
        requestHost: "velvetnails.localhost:3000",
        requestProto: "http",
        publicApiBase: "http://127.0.0.1:9999",
        platformRootDomain: "bookslot.online",
      }),
    ).toBe("http://127.0.0.1:9999");
  });
});

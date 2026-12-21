import { afterEach, describe, expect, it } from "vitest";
import { resolvePublicServerApiOrigin, resolveSpringApiUpstreamOrigin } from "./apiUpstream";

describe("resolvePublicServerApiOrigin", () => {
  afterEach(() => {
    delete process.env.API_PROXY_ORIGIN;
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
  });

  it("uses www apex for tenant hosts when public API is orange-clouded", () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    expect(
      resolvePublicServerApiOrigin({
        requestHost: "katka-nails-cz.bookslot.online",
        requestProto: "https",
        platformRootDomain: "bookslot.online",
      }),
    ).toBe("https://www.bookslot.online");
  });

  it("uses API_PROXY_ORIGIN when set to a direct origin", () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    process.env.API_PROXY_ORIGIN = "https://bookslot-api.up.railway.app";
    expect(
      resolvePublicServerApiOrigin({
        requestHost: "katka-nails-cz.bookslot.online",
        platformRootDomain: "bookslot.online",
        apiProxyOrigin: "https://bookslot-api.up.railway.app",
        publicApiBase: "https://api.bookslot.online",
      }),
    ).toBe("https://bookslot-api.up.railway.app");
  });
});

describe("resolveSpringApiUpstreamOrigin", () => {
  afterEach(() => {
    delete process.env.API_PROXY_ORIGIN;
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
  });

  it("defaults to configured public API for the /api route proxy", () => {
    process.env.NEXT_PUBLIC_API_BASE_URL = "https://api.bookslot.online";
    expect(resolveSpringApiUpstreamOrigin()).toBe("https://api.bookslot.online");
  });
});
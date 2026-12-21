import { afterEach, describe, expect, it } from "vitest";
import { apiRewriteDestination } from "./apiRewrite";

describe("apiRewriteDestination", () => {
  afterEach(() => {
    delete process.env.API_PROXY_ORIGIN;
  });

  it("prefers API_PROXY_ORIGIN over the orange-cloud API host", () => {
    process.env.API_PROXY_ORIGIN = "https://bookslot-api.up.railway.app";
    expect(apiRewriteDestination("https://api.bookslot.online")).toBe(
      "https://bookslot-api.up.railway.app/api/:path*",
    );
  });

  it("proxies production /api to the public Spring origin", () => {
    expect(apiRewriteDestination("https://api.bookslot.online")).toBe(
      "https://api.bookslot.online/api/:path*",
    );
  });

  it("strips a trailing slash on the origin", () => {
    expect(apiRewriteDestination("https://api.bookslot.online/")).toBe(
      "https://api.bookslot.online/api/:path*",
    );
  });

  it("falls back to the local Spring listener", () => {
    expect(apiRewriteDestination(undefined)).toBe("http://127.0.0.1:9999/api/:path*");
    expect(apiRewriteDestination("")).toBe("http://127.0.0.1:9999/api/:path*");
  });
});

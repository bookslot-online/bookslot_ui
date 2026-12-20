import { describe, expect, it } from "vitest";
import { apiRewriteDestination } from "./apiRewrite";

describe("apiRewriteDestination", () => {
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

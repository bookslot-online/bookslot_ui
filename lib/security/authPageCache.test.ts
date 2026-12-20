import { describe, expect, it } from "vitest";
import { AUTH_PAGE_CACHE_HEADERS } from "./httpHeaders";

describe("AUTH_PAGE_CACHE_HEADERS", () => {
  it("disables store and bfcache on admin and auth HTML", () => {
    const map = Object.fromEntries(AUTH_PAGE_CACHE_HEADERS.map((h) => [h.key, h.value]));
    expect(map["Cache-Control"]).toContain("no-store");
    expect(map["Cache-Control"]).toContain("private");
    expect(map.Pragma).toBe("no-cache");
  });
});

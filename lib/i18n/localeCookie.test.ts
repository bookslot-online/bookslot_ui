import { describe, expect, it } from "vitest";
import { localeFromCookieOrServer } from "./localeCookie";

describe("localeFromCookieOrServer", () => {
  it("keeps a client-chosen cookie over a stale server locale", () => {
    expect(localeFromCookieOrServer("uk", "en")).toBe("uk");
  });

  it("uses the server locale when the cookie is empty", () => {
    expect(localeFromCookieOrServer(null, "cs")).toBe("cs");
    expect(localeFromCookieOrServer("", "de")).toBe("de");
  });
});

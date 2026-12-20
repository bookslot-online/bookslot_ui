import { describe, expect, it } from "vitest";
import { shouldGuardInAppHref } from "./inAppHrefGuard";

const ORIGIN = "http://localhost:3000";

describe("shouldGuardInAppHref", () => {
  it("ignores hash jumps on the same page", () => {
    expect(shouldGuardInAppHref("#site-hero", "/admin/settings/site", "", ORIGIN)).toBe(null);
  });

  it("returns the in-app path when leaving the page", () => {
    expect(shouldGuardInAppHref("/admin/services", "/admin/settings/site", "", ORIGIN)).toBe(
      "/admin/services",
    );
  });

  it("ignores absolute URLs on another origin", () => {
    expect(shouldGuardInAppHref("https://example.com/x", "/admin/settings/site", "", ORIGIN)).toBe(
      null,
    );
  });

  it("ignores the same path with the same query", () => {
    expect(shouldGuardInAppHref("/admin/settings/site", "/admin/settings/site", "", ORIGIN)).toBe(
      null,
    );
  });
});

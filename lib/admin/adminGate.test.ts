import { describe, expect, it } from "vitest";
import { shouldRedirectAdminToOnboarding } from "./adminGate";

describe("shouldRedirectAdminToOnboarding", () => {
  it("does not redirect before the client auth snapshot is ready", () => {
    expect(shouldRedirectAdminToOnboarding(false, null)).toBe(false);
    expect(shouldRedirectAdminToOnboarding(false, "ws_maria")).toBe(false);
  });

  it("redirects only after hydration when the token has no workspace", () => {
    expect(shouldRedirectAdminToOnboarding(true, null)).toBe(true);
    expect(shouldRedirectAdminToOnboarding(true, "")).toBe(true);
  });

  it("keeps a published salon on the current admin page after reload", () => {
    expect(shouldRedirectAdminToOnboarding(true, "ws_maria")).toBe(false);
  });
});

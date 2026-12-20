import { describe, expect, it } from "vitest";
import { shouldRedirectAdminToOnboarding, shouldRedirectPlatformAdminToSites } from "./adminGate";

describe("shouldRedirectAdminToOnboarding", () => {
  it("does not redirect before the client auth snapshot is ready", () => {
    expect(shouldRedirectAdminToOnboarding(false, null)).toBe(false);
    expect(shouldRedirectAdminToOnboarding(false, "ws_maria")).toBe(false);
  });

  it("redirects only after hydration when a logged-in token has no workspace", () => {
    expect(shouldRedirectAdminToOnboarding(true, null, true)).toBe(true);
    expect(shouldRedirectAdminToOnboarding(true, "", true)).toBe(true);
  });

  it("does not send a cleared session to onboarding (that becomes register)", () => {
    expect(shouldRedirectAdminToOnboarding(true, null, false)).toBe(false);
  });

  it("keeps a published salon on the current admin page after reload", () => {
    expect(shouldRedirectAdminToOnboarding(true, "ws_maria")).toBe(false);
  });

  it("does not send a platform admin without a salon to onboarding", () => {
    expect(shouldRedirectAdminToOnboarding(true, null, true, true)).toBe(false);
  });
});

describe("shouldRedirectPlatformAdminToSites", () => {
  it("waits when support workspace is in the router search params but not resolved yet", () => {
    expect(
      shouldRedirectPlatformAdminToSites({
        hydrated: true,
        isPlatformAdmin: true,
        workspaceId: "",
        platformRoute: false,
        search: "?workspaceId=ws_savitska-ph",
      }),
    ).toBe(false);
  });

  it("sends a platform admin without a workspace to the sites queue", () => {
    expect(
      shouldRedirectPlatformAdminToSites({
        hydrated: true,
        isPlatformAdmin: true,
        workspaceId: "",
        platformRoute: false,
        search: "",
        pathname: "/admin/calendar",
      }),
    ).toBe(true);
  });

  it("does not bounce Account or phone-setup back to the sites queue", () => {
    const base = {
      hydrated: true,
      isPlatformAdmin: true,
      workspaceId: "",
      platformRoute: false,
      search: "",
    };
    expect(shouldRedirectPlatformAdminToSites({ ...base, pathname: "/admin/account" })).toBe(false);
    expect(shouldRedirectPlatformAdminToSites({ ...base, pathname: "/admin/account/mfa" })).toBe(false);
    expect(shouldRedirectPlatformAdminToSites({ ...base, pathname: "/admin/phone-setup" })).toBe(false);
  });
});

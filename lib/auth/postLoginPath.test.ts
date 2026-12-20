import { describe, expect, it } from "vitest";
import { postLoginPath, requestedPostLoginNext } from "./postLoginPath";

describe("requestedPostLoginNext", () => {
  it("drops home, auth, and unsafe targets", () => {
    expect(requestedPostLoginNext("/")).toBeNull();
    expect(requestedPostLoginNext("/auth/login")).toBeNull();
    expect(requestedPostLoginNext("https://evil.example")).toBeNull();
    expect(requestedPostLoginNext(null)).toBeNull();
  });

  it("keeps calendar deep links and onboarding", () => {
    expect(requestedPostLoginNext("/admin/calendar?event=res-1")).toBe("/admin/calendar?event=res-1");
    expect(requestedPostLoginNext("/onboarding")).toBe("/onboarding");
  });
});

describe("postLoginPath", () => {
  it("sends ADMIN and SUPERADMIN to client-sites config", () => {
    expect(postLoginPath({ roles: ["ADMIN"] })).toBe("/admin/platform/sites");
    expect(postLoginPath({ roles: ["SUPERADMIN"], workspaceId: "ws_x" })).toBe("/admin/platform/sites");
  });

  it("honors platform deep links for admins only", () => {
    expect(postLoginPath({ roles: ["ADMIN"] }, "/admin/platform/sites?q=1")).toBe("/admin/platform/sites?q=1");
    expect(postLoginPath({ roles: ["ADMIN"] }, "/admin/calendar")).toBe("/admin/platform/sites");
  });

  it("sends owners without a workspace to onboarding", () => {
    expect(postLoginPath({ roles: ["SALON_OWNER"] }, "/admin/calendar")).toBe("/onboarding");
    expect(postLoginPath({ roles: ["SALON_OWNER"] }, "/")).toBe("/onboarding");
  });

  it("sends onboarded owners to calendar, honoring a safe next", () => {
    const session = { roles: ["SALON_OWNER"], workspaceId: "ws_studio" };
    expect(postLoginPath(session)).toBe("/admin/calendar");
    expect(postLoginPath(session, "/admin/calendar?event=res-1")).toBe("/admin/calendar?event=res-1");
    expect(postLoginPath(session, "/")).toBe("/admin/calendar");
  });

  it("keeps claim deep links for non-admins", () => {
    expect(postLoginPath({ roles: ["SALON_OWNER"] }, "/claim/abc")).toBe("/claim/abc");
  });
});

import { describe, expect, it } from "vitest";
import { salonHostBlockedPath } from "./salonHostPaths";

describe("salonHostBlockedPath", () => {
  it("allows admin on a salon host and still blocks auth and onboarding", () => {
    expect(salonHostBlockedPath("/admin")).toBe(false);
    expect(salonHostBlockedPath("/admin/calendar")).toBe(false);
    expect(salonHostBlockedPath("/onboarding")).toBe(true);
    expect(salonHostBlockedPath("/auth/login")).toBe(true);
    expect(salonHostBlockedPath("/claim/abc")).toBe(true);
  });
});

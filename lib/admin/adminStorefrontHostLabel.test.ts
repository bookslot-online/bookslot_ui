import { describe, expect, it } from "vitest";
import { resolveAdminStorefrontHostLabel } from "./adminStorefrontHostLabel";

describe("resolveAdminStorefrontHostLabel", () => {
  it("prefers the admin workspace hostLabel", () => {
    expect(
      resolveAdminStorefrontHostLabel({
        workspace: { hostLabel: "katka-nails-cz" } as never,
        user: { parameters: { hostLabel: "katka-nails-ui" } } as never,
        workspaceId: "ws_katka-nails-cz",
      }),
    ).toBe("katka-nails-cz");
  });

  it("reconciles stale parameters when workspace is not loaded yet", () => {
    expect(
      resolveAdminStorefrontHostLabel({
        workspace: null,
        user: { parameters: { hostLabel: "katka-nails-ui", workspaceId: "ws_katka-nails-cz" } } as never,
        workspaceId: "ws_katka-nails-cz",
      }),
    ).toBe("katka-nails-cz");
  });
});
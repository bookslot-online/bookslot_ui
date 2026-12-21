import { describe, expect, it } from "vitest";
import { shouldFetchWorkspaceSettings } from "./workspaceSettingsApi";

describe("shouldFetchWorkspaceSettings", () => {
  it("skips the superadmin empty workspace so booking-window does not hit workspace_not_found", () => {
    expect(shouldFetchWorkspaceSettings("")).toBe(false);
    expect(shouldFetchWorkspaceSettings("   ")).toBe(false);
    expect(shouldFetchWorkspaceSettings("ws_katka-nails-cz")).toBe(true);
    expect(shouldFetchWorkspaceSettings("katka-nails-cz")).toBe(true);
  });
});

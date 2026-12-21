import { describe, expect, it } from "vitest";
import { reconcileHostLabel } from "./reconcileHostLabel";

describe("reconcileHostLabel", () => {
  it("uses workspace id suffix when parameters.hostLabel is stale", () => {
    expect(reconcileHostLabel("ws_katka-nails-cz", "katka-nails-ui")).toBe("katka-nails-cz");
  });

  it("keeps explicit label when it matches the workspace id", () => {
    expect(reconcileHostLabel("ws_katka-nails-cz", "katka-nails-cz")).toBe("katka-nails-cz");
  });

  it("falls back to explicit label when workspace id has no ws_ prefix", () => {
    expect(reconcileHostLabel("katka-nails-ui", "katka-nails-ui")).toBe("katka-nails-ui");
  });
});
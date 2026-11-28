import { describe, expect, it } from "vitest";
import { canCreateHost, hostAvailabilityLine } from "./hostAvailabilityCopy";

describe("hostAvailabilityLine", () => {
  it("inserts the label into the URL sentence", () => {
    expect(
      hostAvailabilityLine("{label}.bookslot.online is already taken. Pick another address.", "maria"),
    ).toBe("maria.bookslot.online is already taken. Pick another address.");
  });
});

describe("canCreateHost", () => {
  it("allows submit only when valid, idle, and ok", () => {
    expect(canCreateHost({ valid: true, checking: false, reason: "ok" })).toBe(true);
    expect(canCreateHost({ valid: true, checking: true, reason: "ok" })).toBe(false);
    expect(canCreateHost({ valid: true, checking: false, reason: "taken" })).toBe(false);
    expect(canCreateHost({ valid: false, checking: false, reason: "ok" })).toBe(false);
    expect(canCreateHost({ valid: true, checking: false, reason: null })).toBe(false);
  });
});

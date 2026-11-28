import { describe, expect, it } from "vitest";
import { safeNextPath } from "./safeNextPath";

describe("safeNextPath", () => {
  it("allows same-origin paths that start with a single slash", () => {
    expect(safeNextPath("/onboarding")).toBe("/onboarding");
    expect(safeNextPath("/admin/calendar")).toBe("/admin/calendar");
    expect(safeNextPath("/claim/abc")).toBe("/claim/abc");
  });

  it("rejects same-origin paths outside the allowlist", () => {
    expect(safeNextPath("/evil")).toBe("/onboarding");
  });

  it("rejects protocol-relative and absolute URLs", () => {
    expect(safeNextPath("//evil.example/phish")).toBe("/onboarding");
    expect(safeNextPath("https://evil.example/phish")).toBe("/onboarding");
    expect(safeNextPath("http://evil.example")).toBe("/onboarding");
  });

  it("falls back to /onboarding when missing or not a path", () => {
    expect(safeNextPath(null)).toBe("/onboarding");
    expect(safeNextPath("")).toBe("/onboarding");
    expect(safeNextPath("onboarding")).toBe("/onboarding");
  });
});

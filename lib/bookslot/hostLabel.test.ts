import { describe, expect, it } from "vitest";
import {
  HOST_LABEL_RESERVED,
  isValidHostLabel,
  previewHostUrls,
  sanitizeHostLabel,
} from "./hostLabel";

describe("isValidHostLabel", () => {
  it("rejects labels shorter than 3 characters", () => {
    expect(isValidHostLabel("ab")).toBe(false);
  });

  it("rejects reserved labels", () => {
    expect(isValidHostLabel("admin")).toBe(false);
  });

  it("accepts a hyphenated salon label", () => {
    expect(isValidHostLabel("maria-nails")).toBe(true);
  });

  it("rejects labels longer than 32 characters", () => {
    expect(isValidHostLabel("a".repeat(33))).toBe(false);
  });

  it("rejects leading or trailing hyphens and uppercase", () => {
    expect(isValidHostLabel("-maria")).toBe(false);
    expect(isValidHostLabel("maria-")).toBe(false);
    expect(isValidHostLabel("MariaNails")).toBe(false);
  });

  it("mirrors the server reserved set", () => {
    expect([...HOST_LABEL_RESERVED].sort()).toEqual(
      [
        "admin",
        "api",
        "app",
        "assets",
        "auth",
        "bookslot",
        "localhost",
        "mail",
        "onboarding",
        "static",
        "www",
      ].sort(),
    );
    for (const label of HOST_LABEL_RESERVED) {
      expect(isValidHostLabel(label)).toBe(false);
    }
  });
});

describe("sanitizeHostLabel", () => {
  it("lowercases, trims, and turns spaces into hyphens", () => {
    expect(sanitizeHostLabel("  Maria Nails  ")).toBe("maria-nails");
  });

  it("strips characters that are not letters, digits, or hyphens", () => {
    expect(sanitizeHostLabel("Maria_Nails!")).toBe("maria-nails");
  });

  it("transliterates Ukrainian and Russian letters before stripping", () => {
    expect(sanitizeHostLabel("Оксана")).toBe("oksana");
    expect(sanitizeHostLabel("Оксана-nails")).toBe("oksana-nails");
    expect(sanitizeHostLabel("Київ")).toBe("kyiv");
    expect(isValidHostLabel(sanitizeHostLabel("Оксана"))).toBe(true);
  });

  it("does not keep a latin fragment when the cyrillic name transliterates", () => {
    expect(sanitizeHostLabel("Оксана-nails")).not.toBe("nails");
  });
});

describe("previewHostUrls", () => {
  it("builds production and local preview hosts", () => {
    expect(previewHostUrls("maria-nails")).toEqual({
      production: "maria-nails.bookslot.online",
      local: "maria-nails.localhost:3000",
    });
  });
});

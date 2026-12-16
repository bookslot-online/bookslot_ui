import { beforeAll, describe, expect, it } from "vitest";
import {
  accentForeground,
  normalizeHex,
  parseFlexibleHex,
  pruneSalonBrandColors,
  publishWorkspaceAccent,
  resolveSalonAccentForeground,
  resolveSalonAccentHex,
  salonBrandThemeStyle,
  subscribeWorkspaceAccent,
  workspaceBrandColors,
  type SalonBrandColors,
} from "./salonAccent";

beforeAll(() => {
  const target = new EventTarget();
  (globalThis as unknown as { window: EventTarget }).window = target;
});

describe("parseFlexibleHex", () => {
  it("accepts 3-digit, 6-digit, and hash-less codes", () => {
    expect(parseFlexibleHex("#fff")).toBe("#ffffff");
    expect(parseFlexibleHex("C9A27A")).toBe("#c9a27a");
    expect(parseFlexibleHex("#d4af37aa")).toBe("#d4af37");
    expect(parseFlexibleHex("nope")).toBeNull();
  });
});

describe("resolveSalonAccentHex", () => {
  it("uses per-theme overrides when set", () => {
    const colors = {
      accentColorHex: "#c9a27a",
      accentColorHexLight: "#2a7564",
      accentForegroundHexDark: "#fffdf9",
    };
    expect(resolveSalonAccentHex(colors, "light")).toBe("#2a7564");
    expect(resolveSalonAccentHex(colors, "dark")).toBe("#c9a27a");
    expect(resolveSalonAccentForeground(colors, "dark")).toBe("#fffdf9");
  });
});

describe("pruneSalonBrandColors", () => {
  it("drops foreground overrides that match autocontrast", () => {
    const accent = "#c9a27a";
    const auto = accentForeground(accent);
    const pruned = pruneSalonBrandColors({
      accentColorHex: accent,
      accentForegroundHexLight: auto,
      accentForegroundHexDark: "#fffdf9",
    });
    expect(pruned.accentForegroundHexLight).toBeUndefined();
    expect(pruned.accentForegroundHexDark).toBe("#fffdf9");
    expect(resolveSalonAccentForeground(pruned, "light")).toBe(auto);
  });

  it("drops legacy fixed cream text on light champagne fills", () => {
    const pruned = pruneSalonBrandColors({
      accentColorHex: "#c9a27a",
      accentForegroundHexLight: "#fffdf9",
    });
    expect(pruned.accentForegroundHexLight).toBeUndefined();
    expect(resolveSalonAccentForeground(pruned, "light")).toBe("#1a1410");
  });
});

describe("workspaceBrandColors", () => {
  it("keeps per-theme fills so admin chrome follows the client color, not the cream default", () => {
    const colors = workspaceBrandColors({
      accentColorHex: "#c9a27a",
      accentColorHexDark: "#c9a0a4",
    });
    const style = salonBrandThemeStyle(colors);
    expect(style["--salon-accent-light" as string]).toBe("#c9a27a");
    expect(style["--salon-accent-dark" as string]).toBe("#c9a0a4");
  });
});

describe("workspace accent broadcast", () => {
  it("notifies subscribers with a normalized hex", () => {
    const seen: SalonBrandColors[] = [];
    const unsubscribe = subscribeWorkspaceAccent((colors) => seen.push(colors));
    publishWorkspaceAccent("#D4AF37");
    unsubscribe();
    publishWorkspaceAccent("#2d6a5a");
    expect(seen).toEqual([{ accentColorHex: normalizeHex("#D4AF37") }]);
  });

  it("broadcasts light and dark fills so chrome can drop the cream default", () => {
    const seen: SalonBrandColors[] = [];
    const unsubscribe = subscribeWorkspaceAccent((colors) => seen.push(colors));
    publishWorkspaceAccent({
      accentColorHex: "#2a7564",
      accentColorHexDark: "#8eb4c9",
    });
    unsubscribe();
    expect(seen).toEqual([{ accentColorHex: "#2a7564", accentColorHexDark: "#8eb4c9" }]);
  });
});

import { beforeAll, describe, expect, it } from "vitest";
import {
  accentForeground,
  normalizeHex,
  parseFlexibleHex,
  isImplicitSalonBrandDefault,
  peekPersistedSalonBrandColors,
  persistSalonBrandFromWorkspace,
  pruneSalonBrandColors,
  publishSalonBrandThemeVars,
  publishWorkspaceAccent,
  resolveCachedSalonBrandColors,
  resolveSalonAccentForeground,
  resolveSalonAccentHex,
  salonBrandThemeStyle,
  selectSalonAccent,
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
      accentColorHexDark: "#8eb4c9",
      accentForegroundHexDark: "#fffdf9",
    };
    expect(resolveSalonAccentHex(colors, "light")).toBe("#2a7564");
    expect(resolveSalonAccentHex(colors, "dark")).toBe("#8eb4c9");
    expect(resolveSalonAccentForeground(colors, "dark")).toBe("#fffdf9");
  });

  it("does not leak cream into dark chrome when only the light fill was picked", () => {
    const colors = {
      accentColorHex: "#c9a27a",
      accentColorHexLight: "#9a3040",
    };
    expect(resolveSalonAccentHex(colors, "light")).toBe("#9a3040");
    expect(resolveSalonAccentHex(colors, "dark")).toBe("#9a3040");
    const style = salonBrandThemeStyle(colors);
    expect(style["--salon-accent-light" as string]).toBe("#9a3040");
    expect(style["--salon-accent-dark" as string]).toBe("#9a3040");
  });

  it("does not leak cream into light chrome when only the dark fill was picked", () => {
    const colors = {
      accentColorHex: "#c9a27a",
      accentColorHexDark: "#8eb4c9",
    };
    expect(resolveSalonAccentHex(colors, "light")).toBe("#8eb4c9");
    expect(resolveSalonAccentHex(colors, "dark")).toBe("#8eb4c9");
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

describe("selectSalonAccent", () => {
  it("paints the whole app — dark chrome follows the picked red instead of leftover cream", () => {
    const next = selectSalonAccent(
      { accentColorHex: "#c9a27a", accentColorHexLight: "#9a3040" },
      "#9a3040",
    );
    expect(next.accentColorHex).toBe("#9a3040");
    expect(next.accentColorHexLight).toBeUndefined();
    expect(next.accentColorHexDark).toBeUndefined();
    expect(resolveSalonAccentHex(next, "light")).toBe("#9a3040");
    expect(resolveSalonAccentHex(next, "dark")).toBe("#9a3040");
    const style = salonBrandThemeStyle(next);
    expect(style["--salon-accent-light" as string]).toBe("#9a3040");
    expect(style["--salon-accent-dark" as string]).toBe("#9a3040");
  });

  it("replaces leftover cream and other-theme fills so the whole app matches the pick", () => {
    const next = selectSalonAccent(
      { accentColorHex: "#c9a27a", accentColorHexDark: "#8eb4c9" },
      "#9a3040",
    );
    expect(next.accentColorHex).toBe("#9a3040");
    expect(next.accentColorHexDark).toBeUndefined();
    expect(resolveSalonAccentHex(next, "light")).toBe("#9a3040");
    expect(resolveSalonAccentHex(next, "dark")).toBe("#9a3040");
  });
});

describe("workspaceBrandColors", () => {
  it("keeps per-theme fills so admin chrome follows the client color, not the cream default", () => {
    const colors = workspaceBrandColors({
      accentColorHex: "#c9a27a",
      accentColorHexDark: "#c9a0a4",
    });
    const style = salonBrandThemeStyle(colors);
    expect(style["--salon-accent-light" as string]).toBe("#c9a0a4");
    expect(style["--salon-accent-dark" as string]).toBe("#c9a0a4");
  });

  it("keeps distinct light and dark fills when both were chosen", () => {
    const colors = workspaceBrandColors({
      accentColorHex: "#2a7564",
      accentColorHexLight: "#9a3040",
      accentColorHexDark: "#8eb4c9",
    });
    const style = salonBrandThemeStyle(colors);
    expect(style["--salon-accent-light" as string]).toBe("#9a3040");
    expect(style["--salon-accent-dark" as string]).toBe("#8eb4c9");
  });
});

describe("implicit default must not clobber a painted salon", () => {
  function mockSessionStorage() {
    const data = new Map<string, string>();
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => {
          data.set(key, value);
        },
        removeItem: (key: string) => {
          data.delete(key);
        },
      },
    });
  }

  it("persistSalonBrandFromWorkspace skips sources with no accent fields", () => {
    mockSessionStorage();
    const root = { style: { setProperty() {} } } as unknown as HTMLElement;
    publishSalonBrandThemeVars({ accentColorHex: "#2a7564" }, root);
    persistSalonBrandFromWorkspace({});
    expect(peekPersistedSalonBrandColors()?.accentColorHex).toBe("#2a7564");
  });

  it("still persists an explicit champagne save from the workspace DTO", () => {
    mockSessionStorage();
    const root = { style: { setProperty() {} } } as unknown as HTMLElement;
    publishSalonBrandThemeVars({ accentColorHex: "#2a7564" }, root);
    persistSalonBrandFromWorkspace({ accentColorHex: "#c9a27a" });
    expect(peekPersistedSalonBrandColors()?.accentColorHex).toBe("#c9a27a");
  });

  it("isImplicitSalonBrandDefault is true only for pruned champagne with no overrides", () => {
    expect(isImplicitSalonBrandDefault({ accentColorHex: "#c9a27a" })).toBe(true);
    expect(isImplicitSalonBrandDefault({ accentColorHex: "#2a7564" })).toBe(false);
    expect(isImplicitSalonBrandDefault({ accentColorHex: "#c9a27a", accentColorHexLight: "#9a3040" })).toBe(false);
  });
});

describe("resolveCachedSalonBrandColors", () => {
  it("keeps the last painted salon color when the next page has not loaded workspace yet", () => {
    const data = new Map<string, string>();
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => {
          data.set(key, value);
        },
        removeItem: (key: string) => {
          data.delete(key);
        },
      },
    });
    const root = { style: { setProperty() {} } } as unknown as HTMLElement;
    publishSalonBrandThemeVars({ accentColorHex: "#2a7564" }, root);
    expect(peekPersistedSalonBrandColors()?.accentColorHex).toBe("#2a7564");
    expect(resolveCachedSalonBrandColors().accentColorHex).toBe("#2a7564");
    expect(resolveCachedSalonBrandColors({}).accentColorHex).toBe("#2a7564");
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

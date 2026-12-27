import { describe, expect, it } from "vitest";
import {
  imageContentType,
  isPlatformIconVersion,
  parseSalonLetterIconVersion,
  parseSalonLogoIconVersion,
  platformAppleIconHref,
  platformIcoHref,
  platformIconHref,
  resolvePublicAssetFile,
  salonIcoHref,
  salonIconHref,
  salonIconVersion,
  salonLetterMarkDataHref,
  salonLetterMarkSvg,
  salonMarkLetter,
  salonTabIconLinks,
  salonTabTitle,
  shouldUsePlatformMark,
} from "./salonTab";

describe("salon tab title", () => {
  it("uses the visitor locale, then the host label", () => {
    expect(salonTabTitle({ uk: "Оксана", en: "Oksana" }, "en", "oksana")).toBe("Oksana");
    expect(salonTabTitle({ uk: "  " }, "uk", "velvetnails")).toBe("velvetnails");
  });

  it("uses owner salon name when the visitor locale has no title", () => {
    expect(salonTabTitle({ cs: "Kadeřnictví Praha" }, "uk", "praha")).toBe("Kadeřnictví Praha");
  });
});

describe("salon mark", () => {
  it("takes the first letter in upper case", () => {
    expect(salonMarkLetter("velvet nails")).toBe("V");
    expect(salonMarkLetter(" ірис")).toBe("І");
    expect(salonMarkLetter("")).toBe("•");
  });

  it("paints the letter on the accent color", () => {
    const svg = salonLetterMarkSvg("v", "#a33d4a");
    expect(svg).toContain('fill="#a33d4a"');
    expect(svg).toContain(">V</text>");
    expect(svg).toContain('fill="#fffdf9"');
    expect(svg).toContain('x="16" y="22.75" text-anchor="middle"');
    expect(svg).not.toContain("dominant-baseline");
  });

  it("uses a dark letter on a light accent", () => {
    expect(salonLetterMarkSvg("V", "#c9a27a")).toContain('fill="#1a1410"');
  });

  it("reads the letter-mark color from the tab icon version", () => {
    expect(parseSalonLetterIconVersion(salonIconVersion(undefined, "#a33d4a", "K"))).toEqual({
      accent: "#a33d4a",
      letter: "K",
    });
    expect(parseSalonLetterIconVersion("png2:#2a7564:І:v7")).toEqual({
      accent: "#2a7564",
      letter: "І",
    });
    expect(parseSalonLetterIconVersion("bmp1:#2a7564:І:v7")).toEqual({
      accent: "#2a7564",
      letter: "І",
    });
    expect(parseSalonLetterIconVersion("/assets/demo/velvet-mark.svg:circle")).toBeNull();
  });

  it("reads uploaded logo paths from the tab icon version", () => {
    expect(parseSalonLogoIconVersion("png2:/assets/demo/velvet-mark.svg:circle")).toBe(
      "/assets/demo/velvet-mark.svg",
    );
    expect(parseSalonLogoIconVersion("bmp1:/api/v1/bookslot/public/logo-files/abc:circle")).toBe(
      "/api/v1/bookslot/public/logo-files/abc",
    );
    expect(parseSalonLogoIconVersion("png2:#a33d4a:K:v7")).toBeNull();
    expect(parseSalonLogoIconVersion("png2:platform")).toBeNull();
  });

  it("embeds the accent in a data URL so the tab can follow live theme changes", () => {
    const href = salonLetterMarkDataHref("K", "#a33d4a");
    expect(href.startsWith("data:image/svg+xml")).toBe(true);
    expect(decodeURIComponent(href)).toContain('fill="#a33d4a"');
    expect(decodeURIComponent(href)).toContain(">K</text>");
  });

  it("uses PNG + BMP ICO for letter-mark tabs, not SVG, so WebKit can paint them", () => {
    const version = salonIconVersion(undefined, "#a33d4a", "K");
    expect(parseSalonLetterIconVersion(version)).toEqual({ accent: "#a33d4a", letter: "K" });
    const links = salonTabIconLinks(version);
    expect(links.png.href).toBe(salonIconHref(version));
    expect(links.png.type).toBe("image/png");
    expect(links.png.href.startsWith("data:")).toBe(false);
    expect(links.ico.href).toBe(salonIcoHref(version));
    expect(links.ico.type).toBe("image/x-icon");
    expect(links.ico.href).toContain("/favicon.ico?");
  });
});

describe("platform tab icon", () => {
  it("names the Bookslot mark so a salon host cannot override it", () => {
    expect(platformIconHref()).toBe("/icon?v=png2%3Aplatform");
    expect(platformIcoHref()).toBe("/favicon.ico?v=bmp1%3Aplatform");
    expect(platformAppleIconHref()).toBe("/apple-icon?v=png2%3Aplatform");
    expect(isPlatformIconVersion("png2:platform")).toBe(true);
    expect(isPlatformIconVersion("bmp1:platform")).toBe(true);
    expect(isPlatformIconVersion("png2:#a33d4a:K:v7")).toBe(false);
    expect(isPlatformIconVersion("/assets/demo/velvet-mark.svg:circle")).toBe(false);
  });

  it("uses the Bookslot mark on a salon host when the tab asks for the platform icon", () => {
    expect(shouldUsePlatformMark("katka", "png2:platform")).toBe(true);
    expect(shouldUsePlatformMark("katka", "png2:#a33d4a:K:v7")).toBe(false);
    expect(shouldUsePlatformMark("katka", "png2")).toBe(false);
    expect(shouldUsePlatformMark(null, "png2")).toBe(true);
    expect(shouldUsePlatformMark(null, null)).toBe(true);
  });
});

describe("salon icon href", () => {
  it("versions uploaded logos by their path and defaults by color and letter", () => {
    expect(salonIconVersion("/assets/demo/velvet-mark.svg", "#c9a27a", "V")).toBe(
      "/assets/demo/velvet-mark.svg:circle",
    );
    expect(salonIconVersion("  ", "#c9a27a", "V")).toBe("#c9a27a:V:v7");
    expect(salonIconHref("/assets/demo/velvet-mark.svg:circle")).toBe(
      "/icon?v=png2%3A%2Fassets%2Fdemo%2Fvelvet-mark.svg%3Acircle",
    );
    expect(salonIcoHref("/assets/demo/velvet-mark.svg:circle")).toBe(
      "/favicon.ico?v=bmp1%3A%2Fassets%2Fdemo%2Fvelvet-mark.svg%3Acircle",
    );
  });
});

describe("public asset paths", () => {
  it("resolves files inside public and rejects escapes", () => {
    expect(resolvePublicAssetFile("/app/public", "/assets/demo/velvet-mark.svg")).toBe(
      "/app/public/assets/demo/velvet-mark.svg",
    );
    expect(resolvePublicAssetFile("/app/public", "/assets/../../package.json")).toBeNull();
    expect(resolvePublicAssetFile("/app/public", "/../package.json")).toBeNull();
    expect(resolvePublicAssetFile("/app/public", "//evil.example/x.png")).toBeNull();
  });

  it("maps image extensions to content types", () => {
    expect(imageContentType("/assets/demo/velvet-mark.svg")).toBe("image/svg+xml");
    expect(imageContentType("/logo.svg?v=1")).toBe("image/svg+xml");
  });
});

describe("demo assets", () => {
  it("demo assets are not jpeg photos", async () => {
    const { readdirSync } = await import("node:fs");
    const files = readdirSync("public/assets/demo");
    expect(files.some((f) => f.endsWith(".jpg") || f.endsWith(".jpeg"))).toBe(false);
  });

  it("service placeholders are pairwise distinct drawings", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    const files = readdirSync("public/assets/demo")
      .filter((f) => f.startsWith("svc-") && f.endsWith(".svg"))
      .sort();
    const bodies = files.map((f) => readFileSync(`public/assets/demo/${f}`, "utf8"));
    expect(new Set(bodies).size).toBe(files.length);
    expect(files.length).toBeGreaterThanOrEqual(8);
  });

  it("hero slides are distinct raster stills", async () => {
    const { readdirSync, readFileSync } = await import("node:fs");
    const files = readdirSync("public/assets/demo")
      .filter((f) => f.startsWith("hero-") && f.endsWith(".webp"))
      .sort();
    const hashes = files.map((f) => readFileSync(`public/assets/demo/${f}`).toString("base64").slice(0, 80));
    expect(new Set(hashes).size).toBe(files.length);
    expect(files).toEqual([
      "hero-art.webp",
      "hero-evening.webp",
      "hero-hands.webp",
      "hero-spa.webp",
      "hero-studio.webp",
    ]);
  });
});

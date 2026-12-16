import { describe, expect, it } from "vitest";
import {
  imageContentType,
  parseSalonLetterIconVersion,
  resolvePublicAssetFile,
  salonIcoHref,
  salonIconHref,
  salonIconVersion,
  salonLetterMarkDataHref,
  salonLetterMarkSvg,
  salonMarkLetter,
  salonTabTitle,
} from "./salonTab";

describe("salon tab title", () => {
  it("uses the visitor locale, then the host label", () => {
    expect(salonTabTitle({ uk: "Оксана", en: "Oksana" }, "en", "oksana")).toBe("Oksana");
    expect(salonTabTitle({ uk: "  " }, "uk", "velvetnails")).toBe("velvetnails");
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
    expect(parseSalonLetterIconVersion("/assets/demo/velvet-mark.svg:circle")).toBeNull();
  });

  it("embeds the accent in a data URL so the tab can follow live theme changes", () => {
    const href = salonLetterMarkDataHref("K", "#a33d4a");
    expect(href.startsWith("data:image/svg+xml")).toBe(true);
    expect(decodeURIComponent(href)).toContain('fill="#a33d4a"');
    expect(decodeURIComponent(href)).toContain(">K</text>");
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
      "/favicon.ico?v=png2%3A%2Fassets%2Fdemo%2Fvelvet-mark.svg%3Acircle",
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
});

import { describe, expect, it } from "vitest";
import { salonStorefrontMetadata } from "./salonTabMetadata";
import type { WorkspacePublicDto } from "./types";

function workspace(overrides: Partial<WorkspacePublicDto> = {}): WorkspacePublicDto {
  return {
    id: "ws-1",
    hostLabel: "katka-nails-cz",
    titlesByLocale: { uk: "Katka Nails" },
    taglineByLocale: { uk: "Pro nails" },
    accentColorHexLight: "#9a3d4d",
    accentColorHexDark: "#9a3d4d",
    logoAssetPath: "/api/v1/bookslot/public/logo-files/katka.png",
    ...overrides,
  } as WorkspacePublicDto;
}

describe("salonStorefrontMetadata", () => {
  it("versions tab icons in SSR metadata from the workspace logo", () => {
    const meta = salonStorefrontMetadata(workspace(), "uk");
    expect(meta.title).toBe("Katka Nails");
    expect(meta.description).toBe("Pro nails");
    const icons = meta.icons;
    expect(icons).toBeDefined();
    const iconList = Array.isArray(icons?.icon) ? icons.icon : icons?.icon ? [icons.icon] : [];
    const hrefs = iconList.map((i) => (typeof i === "string" ? i : i.url));
    expect(hrefs.some((h) => h?.includes(encodeURIComponent("/api/v1/bookslot/public/logo-files/katka.png:circle")))).toBe(
      true,
    );
    expect(hrefs.some((h) => h?.includes("/favicon.ico?"))).toBe(true);
    expect(hrefs[0]).toContain("/favicon.ico?");
    const shortcuts = meta.icons?.shortcut;
    const shortcutList = Array.isArray(shortcuts) ? shortcuts : shortcuts ? [shortcuts] : [];
    expect(shortcutList.map((i) => (typeof i === "string" ? i : i.url)).join(" ")).toContain("/favicon.ico?");
  });

  it("falls back to a letter-mark version when there is no logo", () => {
    const meta = salonStorefrontMetadata(workspace({ logoAssetPath: undefined }), "uk");
    const icons = meta.icons;
    const iconList = Array.isArray(icons?.icon) ? icons.icon : icons?.icon ? [icons.icon] : [];
    const hrefs = iconList.map((i) => (typeof i === "string" ? i : i.url)).join(" ");
    expect(hrefs).toContain(encodeURIComponent("#9a3d4d:K:v7"));
  });

  it("does not put another locale's slogan in the document description", () => {
    const meta = salonStorefrontMetadata(
      workspace({
        titlesByLocale: { cs: "Kadeřnictví Praha" },
        taglineByLocale: { cs: "Klíd" },
      }),
      "uk",
    );
    expect(meta.title).toBe("Kadeřnictví Praha");
    expect(meta.description).toBe("Kadeřnictví Praha");
  });

  it("hides the slogan in metadata when the hero tagline is disabled", () => {
    const meta = salonStorefrontMetadata(
      workspace({
        titlesByLocale: { uk: "Katka Nails" },
        taglineByLocale: { uk: "Pro nails" },
        heroTaglineEnabled: false,
      }),
      "uk",
    );
    expect(meta.description).toBe("Katka Nails");
  });
});

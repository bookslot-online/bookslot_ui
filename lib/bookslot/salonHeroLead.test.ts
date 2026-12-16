import { describe, expect, it } from "vitest";
import { salonHeroLeadVideoProps, salonHeroSlides } from "./salonHeroLead";
import type { WorkspacePublicDto } from "./types";

function workspace(overrides: Partial<WorkspacePublicDto> = {}): WorkspacePublicDto {
  return {
    id: "ws_x",
    hostLabel: "x",
    titlesByLocale: { en: "X" },
    aboutByLocale: { en: "" },
    ...overrides,
  };
}

describe("salonHeroLeadVideoProps", () => {
  it("returns parser props when the first hero slide is a video", () => {
    const lead = salonHeroLeadVideoProps(
      workspace({
        heroAssetPaths: ["/api/v1/bookslot/public/portfolio-files/ws/clip.mp4", "/photo.jpg"],
        heroSlideLayouts: [
          { fit: "contain", focusX: 50, focusY: 50 },
          { fit: "cover", focusX: 0, focusY: 10 },
        ],
      }),
    );
    expect(lead).toEqual({
      src: "/api/v1/bookslot/public/portfolio-files/ws/clip.mp4",
      loop: false,
      fit: "contain",
      objectPosition: undefined,
    });
  });

  it("is null when the first slide is a photo", () => {
    expect(
      salonHeroLeadVideoProps(workspace({ heroAssetPaths: ["/photo.jpg", "/clip.mp4"] })),
    ).toBeNull();
  });
});

describe("salonHeroSlides", () => {
  it("drops duplicate paths so the carousel actually changes", () => {
    expect(
      salonHeroSlides(
        workspace({
          heroAssetPaths: ["/a.webp", "/a.webp", "/b.webp", ""],
        }),
      ),
    ).toEqual(["/a.webp", "/b.webp"]);
  });
});

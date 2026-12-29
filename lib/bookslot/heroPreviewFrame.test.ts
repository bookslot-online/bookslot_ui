import { describe, expect, it } from "vitest";
import {
  HERO_PREVIEW_STAGE_HEIGHT_PX,
  HERO_PREVIEW_STAGE_WIDTH_PX,
  HERO_PUBLIC_STAGE_HEIGHT,
  HERO_PUBLIC_STAGE_WIDTH,
  heroPreviewScale,
  heroPreviewStageStyle,
  heroPublicStagePx,
} from "./heroPreviewFrame";

describe("heroPreviewFrame", () => {
  it("locks the admin preview to the 1440×736 desktop hero, not 21/9 or the live viewport", () => {
    expect(HERO_PREVIEW_STAGE_WIDTH_PX).toBe(1440);
    expect(HERO_PREVIEW_STAGE_HEIGHT_PX).toBe(736);
    expect(heroPreviewStageStyle(0.5)).toEqual({
      width: "1440px",
      height: "736px",
    });
    expect(heroPreviewStageStyle(0.5)).not.toHaveProperty("transform");
    expect(heroPreviewStageStyle(0.5)).not.toHaveProperty("zoom");
    expect(heroPreviewScale(720, HERO_PREVIEW_STAGE_WIDTH_PX)).toBe(0.5);
    const frameWidth = 960;
    const scale = heroPreviewScale(frameWidth, HERO_PREVIEW_STAGE_WIDTH_PX);
    expect(HERO_PREVIEW_STAGE_HEIGHT_PX * scale).toBeCloseTo(
      frameWidth * (HERO_PREVIEW_STAGE_HEIGHT_PX / HERO_PREVIEW_STAGE_WIDTH_PX),
    );
  });

  it("keeps public hero height as min(92svh, 46rem)", () => {
    expect(HERO_PUBLIC_STAGE_WIDTH).toBe("100vw");
    expect(HERO_PUBLIC_STAGE_HEIGHT).toBe("min(92svh, 46rem)");
    expect(heroPublicStagePx({ width: 1920, height: 1080 })).toEqual({ width: 1920, height: 736 });
    expect(heroPublicStagePx({ width: 1280, height: 700 })).toEqual({ width: 1280, height: 644 });
    expect(heroPreviewScale(0, 1920)).toBe(0);
  });
});

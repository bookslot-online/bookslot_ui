import { describe, expect, it } from "vitest";
import {
  HERO_PUBLIC_STAGE_HEIGHT,
  HERO_PUBLIC_STAGE_WIDTH,
  heroPreviewScale,
  heroPreviewStageStyle,
  heroPublicStagePx,
} from "./heroPreviewFrame";

describe("heroPreviewFrame", () => {
  it("uses the public cinematic viewport and zooms without CSS transform", () => {
    expect(HERO_PUBLIC_STAGE_WIDTH).toBe("100vw");
    expect(HERO_PUBLIC_STAGE_HEIGHT).toBe("min(92svh, 46rem)");
    expect(heroPreviewStageStyle(0.5)).toEqual({
      width: "100vw",
      height: "min(92svh, 46rem)",
    });
    expect(heroPreviewStageStyle(0.5)).not.toHaveProperty("transform");
    expect(heroPreviewStageStyle(0.5)).not.toHaveProperty("zoom");
  });

  it("matches public min(92svh, 46rem) height and scales to the preview frame", () => {
    expect(heroPublicStagePx({ width: 1920, height: 1080 })).toEqual({ width: 1920, height: 736 });
    expect(heroPublicStagePx({ width: 1280, height: 700 })).toEqual({ width: 1280, height: 644 });
    expect(heroPreviewScale(960, 1920)).toBe(0.5);
    expect(heroPreviewScale(0, 1920)).toBe(0);
  });
});

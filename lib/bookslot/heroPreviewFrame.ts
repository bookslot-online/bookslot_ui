import type { CSSProperties } from "react";

/** Same box as `.salon-hero-cinematic:not([data-preview="true"])`. */
export const HERO_PUBLIC_STAGE_WIDTH = "100vw";
export const HERO_PUBLIC_STAGE_HEIGHT = "min(92svh, 46rem)";
export const HERO_PUBLIC_MAX_HEIGHT_REM = 46;
export const HERO_PUBLIC_SVH_RATIO = 0.92;

/** Desktop public hero at 1440×46rem — admin preview must match this box, not 21/9. */
export const HERO_PREVIEW_STAGE_WIDTH_PX = 1440;
export const HERO_PREVIEW_STAGE_HEIGHT_PX = 736;

export function heroPublicStagePx(viewport: {
  width: number;
  height: number;
  rootFontPx?: number;
}): { width: number; height: number } {
  const rem = viewport.rootFontPx && viewport.rootFontPx > 0 ? viewport.rootFontPx : 16;
  return {
    width: Math.max(1, viewport.width),
    height: Math.max(1, Math.min(HERO_PUBLIC_MAX_HEIGHT_REM * rem, viewport.height * HERO_PUBLIC_SVH_RATIO)),
  };
}

export function heroPreviewScale(frameWidth: number, stageWidth: number): number {
  if (frameWidth <= 0 || stageWidth <= 0) return 0;
  return frameWidth / stageWidth;
}

export function heroPreviewStageStyle(_scale: number): CSSProperties {
  return {
    width: `${HERO_PREVIEW_STAGE_WIDTH_PX}px`,
    height: `${HERO_PREVIEW_STAGE_HEIGHT_PX}px`,
  };
}

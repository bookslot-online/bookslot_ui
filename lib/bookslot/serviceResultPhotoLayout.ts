import {
  HERO_FIT_COVER,
  HERO_FOCUS_DEFAULT,
  HERO_SCALE_DEFAULT,
  heroCoverImageStyle,
  normalizeHeroFocusPercent,
  normalizeHeroScale,
  remapHeroSlideLayouts,
  type HeroFit,
  type HeroSlideLayout,
} from "@/lib/bookslot/heroSlideLayout";
import type { CSSProperties } from "react";
import type { ServiceCatalogDetailSize } from "@/lib/bookslot/serviceCatalogLayout";
import type { ResultPhotoItem } from "@/lib/bookslot/serviceResultPhotos";

export type ServiceResultPhotoLayout = HeroSlideLayout;

export function defaultServiceResultPhotoLayout(): ServiceResultPhotoLayout {
  return {
    fit: HERO_FIT_COVER,
    focusX: HERO_FOCUS_DEFAULT,
    focusY: HERO_FOCUS_DEFAULT,
    scale: HERO_SCALE_DEFAULT,
  };
}

export function sanitizeServiceResultPhotoLayout(
  raw: Partial<ServiceResultPhotoLayout> | null | undefined,
): ServiceResultPhotoLayout {
  if (!raw) return defaultServiceResultPhotoLayout();
  return {
    fit: HERO_FIT_COVER,
    focusX: normalizeHeroFocusPercent(raw.focusX),
    focusY: normalizeHeroFocusPercent(raw.focusY),
    scale: normalizeHeroScale(raw.scale),
  };
}

export function alignResultPhotoLayouts(
  pathCount: number,
  layouts: Array<Partial<ServiceResultPhotoLayout> | null | undefined> | null | undefined,
): ServiceResultPhotoLayout[] {
  const source = layouts ?? [];
  const count = Math.max(0, pathCount);
  return Array.from({ length: count }, (_, i) =>
    sanitizeServiceResultPhotoLayout(i < source.length ? source[i] : null),
  );
}

export function remapResultPhotoLayouts(
  oldPaths: string[],
  oldLayouts: Array<Partial<ServiceResultPhotoLayout> | null | undefined> | null | undefined,
  newPaths: string[],
): ServiceResultPhotoLayout[] {
  return remapHeroSlideLayouts(oldPaths, oldLayouts, newPaths).map(sanitizeServiceResultPhotoLayout);
}

/** One layout per editor photo, same order as the grid (queued + saved). */
export function resultPhotoLayoutsForItems(
  items: ResultPhotoItem[],
  layouts: ServiceResultPhotoLayout[],
): ServiceResultPhotoLayout[] {
  return alignResultPhotoLayouts(items.length, layouts);
}

/** Layouts for persisted paths only, still aligned to each saved item’s grid index. */
export function resultPhotoLayoutsForSavedItems(
  items: ResultPhotoItem[],
  layouts: ServiceResultPhotoLayout[],
): ServiceResultPhotoLayout[] {
  const aligned = resultPhotoLayoutsForItems(items, layouts);
  return items.flatMap((item, index) => (item.kind === "saved" ? [aligned[index]] : []));
}

export function remapResultPhotoLayoutsByPhotoId(
  oldPhotos: Array<{ id: string }>,
  oldLayouts: ServiceResultPhotoLayout[],
  newPhotos: Array<{ id: string }>,
): ServiceResultPhotoLayout[] {
  return newPhotos.map((photo) => {
    const index = oldPhotos.findIndex((item) => item.id === photo.id);
    if (index < 0) return defaultServiceResultPhotoLayout();
    return sanitizeServiceResultPhotoLayout(oldLayouts[index]);
  });
}

/** CSS props for BookslotImage on the public site and admin thumbnails. */
export function serviceResultPhotoImageProps(layout?: ServiceResultPhotoLayout | null): {
  fit: HeroFit;
  style?: CSSProperties;
} {
  const normalized = layout ? sanitizeServiceResultPhotoLayout(layout) : defaultServiceResultPhotoLayout();
  return {
    fit: HERO_FIT_COVER,
    style: heroCoverImageStyle(normalized.focusX, normalized.focusY, normalized.scale),
  };
}

export function serviceResultPhotoZoomStyle(layout?: ServiceResultPhotoLayout | null): CSSProperties {
  const normalized = layout ? sanitizeServiceResultPhotoLayout(layout) : defaultServiceResultPhotoLayout();
  return {
    transform: `scale(${normalized.scale})`,
    transformOrigin: `${normalized.focusX}% ${normalized.focusY}%`,
  };
}

/** Desktop `#services` `--salon-service-panel-h` at `min-width: 768px`. */
export const SERVICE_PHOTO_PANEL_HEIGHT_REM: Record<ServiceCatalogDetailSize, number> = {
  compact: 22,
  standard: 28,
  spacious: 36,
};

const SALON_MAX_REM = 70;
const SALON_GUTTER_REM = 1;
const SERVICE_PHOTO_COLUMN = 1.05 / (1.05 + 0.95);

/** Photo pane size on the public desktop service card (same split + height tokens as salon.css `--salon-service-photo-aspect`). */
export function servicePhotoCardMediaRem(detailSize: ServiceCatalogDetailSize): { width: number; height: number } {
  return {
    width: (SALON_MAX_REM - SALON_GUTTER_REM * 2) * SERVICE_PHOTO_COLUMN,
    height: SERVICE_PHOTO_PANEL_HEIGHT_REM[detailSize],
  };
}

export function serviceResultPhotoPreviewAspect(detailSize: ServiceCatalogDetailSize): {
  thumb: number;
  detail: number;
} {
  const frame = servicePhotoCardMediaRem(detailSize);
  return { thumb: 1, detail: frame.width / frame.height };
}

export function serviceResultPhotoLayoutIsCustom(layout?: ServiceResultPhotoLayout | null): boolean {
  const normalized = sanitizeServiceResultPhotoLayout(layout);
  return (
    normalized.focusX !== HERO_FOCUS_DEFAULT ||
    normalized.focusY !== HERO_FOCUS_DEFAULT ||
    normalized.scale !== HERO_SCALE_DEFAULT
  );
}
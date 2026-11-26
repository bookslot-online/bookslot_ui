export const HERO_FIT_CONTAIN = "contain";
export const HERO_FIT_COVER = "cover";
export const HERO_FOCUS_DEFAULT = 50;

export type HeroFit = typeof HERO_FIT_CONTAIN | typeof HERO_FIT_COVER;

export type HeroSlideLayout = {
  fit: HeroFit;
  focusX: number;
  focusY: number;
};

export function normalizeHeroFit(value: string | null | undefined): HeroFit {
  return value === HERO_FIT_COVER ? HERO_FIT_COVER : HERO_FIT_CONTAIN;
}

export function normalizeHeroFocusPercent(value: number | null | undefined): number {
  if (value == null || Number.isNaN(value) || !Number.isFinite(value)) return HERO_FOCUS_DEFAULT;
  return Math.min(100, Math.max(0, value));
}

export function defaultHeroSlideLayout(): HeroSlideLayout {
  return { fit: HERO_FIT_CONTAIN, focusX: HERO_FOCUS_DEFAULT, focusY: HERO_FOCUS_DEFAULT };
}

export function sanitizeHeroSlideLayout(raw: Partial<HeroSlideLayout> | null | undefined): HeroSlideLayout {
  return {
    fit: normalizeHeroFit(raw?.fit),
    focusX: normalizeHeroFocusPercent(raw?.focusX),
    focusY: normalizeHeroFocusPercent(raw?.focusY),
  };
}

export function alignHeroSlideLayouts(
  pathCount: number,
  layouts: Array<Partial<HeroSlideLayout> | null | undefined> | null | undefined,
): HeroSlideLayout[] {
  const count = Math.max(0, pathCount);
  const source = layouts ?? [];
  return Array.from({ length: count }, (_, i) => sanitizeHeroSlideLayout(source[i]));
}

export function remapHeroSlideLayouts(
  oldPaths: string[],
  oldLayouts: Array<Partial<HeroSlideLayout> | null | undefined> | null | undefined,
  newPaths: string[],
): HeroSlideLayout[] {
  const used = new Set<number>();
  return newPaths.map((path) => {
    const index = oldPaths.findIndex((candidate, i) => candidate === path && !used.has(i));
    if (index < 0) return defaultHeroSlideLayout();
    used.add(index);
    return sanitizeHeroSlideLayout(oldLayouts?.[index]);
  });
}

export function heroFocusStyle(focusX: number, focusY: number): { objectPosition: string } {
  return {
    objectPosition: `${normalizeHeroFocusPercent(focusX)}% ${normalizeHeroFocusPercent(focusY)}%`,
  };
}

export function coverOverflow(box: { width: number; height: number }, natural: { width: number; height: number }): {
  extraW: number;
  extraH: number;
} {
  if (box.width <= 0 || box.height <= 0 || natural.width <= 0 || natural.height <= 0) {
    return { extraW: 0, extraH: 0 };
  }
  const boxAspect = box.width / box.height;
  const imageAspect = natural.width / natural.height;
  if (imageAspect > boxAspect) {
    return { extraW: box.height * imageAspect - box.width, extraH: 0 };
  }
  return { extraW: 0, extraH: box.width / imageAspect - box.height };
}

export function pointerToHeroFocusPercent(input: {
  startFocusX: number;
  startFocusY: number;
  startClientX: number;
  startClientY: number;
  clientX: number;
  clientY: number;
  extraW: number;
  extraH: number;
}): { x: number; y: number } {
  const startX = normalizeHeroFocusPercent(input.startFocusX);
  const startY = normalizeHeroFocusPercent(input.startFocusY);
  const dx = input.clientX - input.startClientX;
  const dy = input.clientY - input.startClientY;
  const x =
    input.extraW <= 0 ? startX : normalizeHeroFocusPercent(startX - (dx / input.extraW) * 100);
  const y =
    input.extraH <= 0 ? startY : normalizeHeroFocusPercent(startY - (dy / input.extraH) * 100);
  return { x, y };
}

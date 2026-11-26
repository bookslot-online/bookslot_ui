export const HERO_COPY_DEFAULT_X = 8;
export const HERO_COPY_DEFAULT_Y = 82;

export type HeroCopyPoint = { x: number; y: number };

export const HERO_COPY_PRESETS: Record<string, HeroCopyPoint> = {
  "top-left": { x: 0, y: 0 },
  "top-center": { x: 50, y: 0 },
  "top-right": { x: 100, y: 0 },
  "middle-left": { x: 0, y: 50 },
  "middle-center": { x: 50, y: 50 },
  "middle-right": { x: 100, y: 50 },
  "bottom-left": { x: HERO_COPY_DEFAULT_X, y: HERO_COPY_DEFAULT_Y },
  "bottom-center": { x: 50, y: 100 },
  "bottom-right": { x: 100, y: 100 },
};

export function normalizeHeroCopyPercent(value: number | null | undefined, fallback: number): number {
  if (value == null || Number.isNaN(value) || !Number.isFinite(value)) return fallback;
  return Math.min(100, Math.max(0, value));
}

export function heroCopyStackStyle(x: number, y: number): { left: string; top: string; transform: string } {
  const nx = normalizeHeroCopyPercent(x, HERO_COPY_DEFAULT_X);
  const ny = normalizeHeroCopyPercent(y, HERO_COPY_DEFAULT_Y);
  return {
    left: `${nx}%`,
    top: `${ny}%`,
    transform: `translate(-${nx}%, -${ny}%)`,
  };
}

export function pointerToHeroCopyPercent(input: {
  clientX: number;
  clientY: number;
  hero: { left: number; top: number; width: number; height: number };
  card: { width: number; height: number };
  grabOffsetX: number;
  grabOffsetY: number;
}): HeroCopyPoint {
  const visualLeft = input.clientX - input.hero.left - input.grabOffsetX;
  const visualTop = input.clientY - input.hero.top - input.grabOffsetY;
  const freeW = input.hero.width - input.card.width;
  const freeH = input.hero.height - input.card.height;
  const x = freeW <= 0 ? 0 : (visualLeft / freeW) * 100;
  const y = freeH <= 0 ? 0 : (visualTop / freeH) * 100;
  return {
    x: normalizeHeroCopyPercent(x, 0),
    y: normalizeHeroCopyPercent(y, 0),
  };
}

export function nudgeHeroCopyPercent(current: number, delta: number): number {
  return normalizeHeroCopyPercent(current + delta, current);
}

function snap(value: number, min: number, max: number, step: number): number {
  const clamped = Math.min(max, Math.max(min, value));
  return Math.round(clamped / step) * step;
}

export function calendarHourClass(hour: number): string {
  return `cal-hour-${Math.max(0, Math.min(14, hour - 8))}`;
}

export function calendarBlockClass(topPx: number, heightPx: number): string {
  const row = Math.max(0, Math.min(168, Math.round(topPx / 6)));
  const height = Math.max(1, Math.min(80, Math.round(heightPx / 6)));
  return `cal-r-${row} cal-h-${height}`;
}

export function heroCoverClass(focusX: number, focusY: number, scale: number): string {
  const x = snap(focusX, 0, 100, 5);
  const y = snap(focusY, 0, 100, 5);
  const z = snap(Math.round(scale * 10), 10, 30, 1);
  return `hero-cover photo-zoom hero-fx-${x} hero-fy-${y} hero-zs-${z}`;
}

export function heroCopyStackClass(x: number, y: number): string {
  const nx = snap(Math.round(x), 0, 100, 1);
  const ny = snap(Math.round(y), 0, 100, 1);
  return `hero-copy-stack hero-copy-x-${nx} hero-copy-y-${ny}`;
}

export function widthPctClass(pct: number): string {
  return `w-pct-${snap(pct, 0, 100, 5)}`;
}

export function previewZoomClass(scale: number): string {
  const n = snap(Math.round(scale * 100), 1, 100, 1);
  return `hero-preview-stage crop-zoom-${n}`;
}

export function eventTone(status: string): string {
  return status.toLowerCase();
}

export function eventBlockClass(status: string): string {
  return `cal-ev-${eventTone(status)}`;
}

export function eventPillClass(status: string): string {
  const tone = eventTone(status);
  return `cal-pill cal-pill-${tone}`;
}

export function eventDotClass(status: string): string {
  const tone = eventTone(status);
  return `cal-ev-dot cal-ev-dot-${tone}`;
}

export function accentSwatchClass(hex: string): string {
  return `swatch-${hex.replace("#", "").toLowerCase()}`;
}

import type { CSSProperties } from "react";

const STORAGE_KEY = "bookslot_salon_accent";

export type SalonAccentPreset = {
  id: string;
  name: string;
  hex: string;
};

/** Luxury palette — visitor override or admin inspiration. */
export const SALON_ACCENT_PRESETS: SalonAccentPreset[] = [
  { id: "champagne", name: "Champagne", hex: "#c9a27a" },
  { id: "rose", name: "Rose quartz", hex: "#e8b4b8" },
  { id: "noir-gold", name: "Noir gold", hex: "#d4af37" },
  { id: "emerald", name: "Emerald", hex: "#2d6a5a" },
  { id: "plum", name: "Plum", hex: "#8b6b9e" },
  { id: "pearl", name: "Pearl", hex: "#7d8c96" },
];

export function readSalonAccentOverride(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return v && /^#[0-9a-fA-F]{6}$/.test(v) ? v : null;
  } catch {
    return null;
  }
}

export function writeSalonAccentOverride(hex: string | null) {
  if (typeof window === "undefined") return;
  if (hex) localStorage.setItem(STORAGE_KEY, hex);
  else localStorage.removeItem(STORAGE_KEY);
}

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Readable text on accent-filled buttons. */
export function accentForeground(hex: string): string {
  const c = parseHex(hex);
  if (!c) return "#fffdf9";
  const l = (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;
  return l > 0.62 ? "#1a1410" : "#fffdf9";
}

export function salonThemeStyle(accentHex: string): CSSProperties {
  const fg = accentForeground(accentHex);
  return {
    ["--accent" as string]: accentHex,
    ["--accent-foreground" as string]: fg,
  };
}

export function normalizeHex(hex: string, fallback = "#c9a27a"): string {
  const c = parseHex(hex);
  return c ? `#${hex.replace(/^#/, "").toLowerCase()}` : fallback;
}
import type { CSSProperties } from "react";

const STORAGE_KEY = "bookslot_salon_accent";

export type SalonAccentPreset = {
  id: string;
  name: string;
  hex: string;
};

/** Timeless accents — visitor override or admin inspiration. */
export const SALON_ACCENT_PRESETS: SalonAccentPreset[] = [
  { id: "champagne", name: "Champagne", hex: "#c9a27a" },
  { id: "rose", name: "Dusty rose", hex: "#c9a0a4" },
  { id: "wine", name: "Wine", hex: "#a33d4a" },
  { id: "emerald", name: "Emerald", hex: "#2a7564" },
  { id: "plum", name: "Plum", hex: "#6a5088" },
  { id: "slate", name: "Slate", hex: "#54748c" },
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

/** Accepts #RGB, #RRGGBB, RRGGBB, or 8-digit hex (alpha ignored). */
export function parseFlexibleHex(raw: string): string | null {
  const s = raw.trim().replace(/^#/, "");
  if (/^[0-9a-fA-F]{3}$/.test(s)) {
    return `#${[...s].map((ch) => ch + ch).join("")}`.toLowerCase();
  }
  if (/^[0-9a-fA-F]{6}$/.test(s)) return `#${s.toLowerCase()}`;
  if (/^[0-9a-fA-F]{8}$/.test(s)) return `#${s.slice(0, 6).toLowerCase()}`;
  return null;
}

function parseHex(hex: string): { r: number; g: number; b: number } | null {
  const normalized = parseFlexibleHex(hex);
  if (!normalized) return null;
  const n = parseInt(normalized.slice(1), 16);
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

const WORKSPACE_ACCENT_EVENT = "bookslot:workspace-accent";

function browserWindow(): Window | undefined {
  if (typeof globalThis === "undefined") return undefined;
  return (globalThis as { window?: Window }).window;
}

/** Push a saved workspace accent so AdminShell can apply it without a reload. */
export function publishWorkspaceAccent(hex: string) {
  browserWindow()?.dispatchEvent(new CustomEvent(WORKSPACE_ACCENT_EVENT, { detail: normalizeHex(hex) }));
}

export function subscribeWorkspaceAccent(onAccent: (hex: string) => void): () => void {
  const win = browserWindow();
  if (!win) return () => {};
  const handler = (event: Event) => {
    const hex = (event as CustomEvent<string>).detail;
    if (typeof hex === "string") onAccent(normalizeHex(hex));
  };
  win.addEventListener(WORKSPACE_ACCENT_EVENT, handler);
  return () => win.removeEventListener(WORKSPACE_ACCENT_EVENT, handler);
}

export function normalizeHex(hex: string, fallback = "#c9a27a"): string {
  return parseFlexibleHex(hex) ?? fallback;
}
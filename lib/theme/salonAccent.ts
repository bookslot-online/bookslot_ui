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

/** Button fills tuned for light salon pages (deeper, readable on cream backgrounds). */
export const SALON_LIGHT_THEME_FILL_PRESETS: SalonAccentPreset[] = [
  { id: "champagne", name: "Champagne", hex: "#c9a27a" },
  { id: "copper", name: "Copper", hex: "#b8744f" },
  { id: "wine", name: "Wine", hex: "#9a3d4d" },
  { id: "evergreen", name: "Evergreen", hex: "#2d6b5a" },
];

/** Slightly lifted accents so buttons stay vivid on dark chrome. */
export const SALON_DARK_THEME_FILL_PRESETS: SalonAccentPreset[] = [
  { id: "champagne-glow", name: "Champagne glow", hex: "#d9b48a" },
  { id: "blush", name: "Blush", hex: "#e0aeb2" },
  { id: "coral", name: "Soft coral", hex: "#e08a72" },
  { id: "frost", name: "Frost blue", hex: "#8eb4c9" },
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

export type SalonBrandColors = {
  accentColorHex?: string;
  accentColorHexLight?: string;
  accentColorHexDark?: string;
  accentForegroundHexLight?: string;
  accentForegroundHexDark?: string;
};

export function resolveSalonAccentHex(colors: SalonBrandColors, theme: "light" | "dark"): string {
  const base = normalizeHex(colors.accentColorHex ?? "#c9a27a");
  const light = readOptionalAccentHex(colors.accentColorHexLight);
  const dark = readOptionalAccentHex(colors.accentColorHexDark);
  if (theme === "light") return light ?? dark ?? base;
  return dark ?? light ?? base;
}

function readOptionalAccentHex(raw?: string | null): string | undefined {
  if (!raw?.trim()) return undefined;
  const parsed = parseFlexibleHex(raw);
  return parsed ? normalizeHex(parsed) : undefined;
}

export type SalonBrandColorSource = {
  accentColorHex?: string | null;
  accentColorHexLight?: string | null;
  accentColorHexDark?: string | null;
  accentForegroundHexLight?: string | null;
  accentForegroundHexDark?: string | null;
};

export function salonBrandSourceHasCustom(source?: SalonBrandColorSource | null): boolean {
  return Boolean(source?.accentColorHex || source?.accentColorHexLight || source?.accentColorHexDark);
}

export function isImplicitSalonBrandDefault(colors: SalonBrandColors): boolean {
  const pruned = pruneSalonBrandColors(colors);
  return (
    pruned.accentColorHex === "#c9a27a" &&
    !pruned.accentColorHexLight &&
    !pruned.accentColorHexDark
  );
}

/** Workspace/public DTO → pruned brand colors, including per-theme fills. */
export function workspaceBrandColors(source: SalonBrandColorSource = {}): SalonBrandColors {
  return pruneSalonBrandColors({
    accentColorHex: source.accentColorHex ?? undefined,
    accentColorHexLight: source.accentColorHexLight ?? undefined,
    accentColorHexDark: source.accentColorHexDark ?? undefined,
    accentForegroundHexLight: source.accentForegroundHexLight ?? undefined,
    accentForegroundHexDark: source.accentForegroundHexDark ?? undefined,
  });
}

/** User picked a color: the whole app uses it, including leftover cream on the other theme. */
export function selectSalonAccent(_colors: SalonBrandColors, hex: string): SalonBrandColors {
  return pruneSalonBrandColors({ accentColorHex: normalizeHex(hex) });
}

/** Drop empty, invalid, or redundant saved overrides so autocontrast stays stable across reloads. */
export function pruneSalonBrandColors(colors: SalonBrandColors): SalonBrandColors {
  const accentColorHex = normalizeHex(colors.accentColorHex ?? "#c9a27a");
  const next: SalonBrandColors = { accentColorHex };
  const accentColorHexLight = readOptionalAccentHex(colors.accentColorHexLight);
  const accentColorHexDark = readOptionalAccentHex(colors.accentColorHexDark);
  if (accentColorHexLight) next.accentColorHexLight = accentColorHexLight;
  if (accentColorHexDark) next.accentColorHexDark = accentColorHexDark;

  const isStaleForegroundOverride = (theme: "light" | "dark", override: string, accent: string) => {
    const auto = accentForeground(accent);
    const normalized = normalizeHex(override);
    if (normalized === auto) return true;
    // Older saves pinned cream/dark text per theme instead of contrast against the fill.
    if (theme === "light" && normalized === "#fffdf9" && auto === "#1a1410") return true;
    if (theme === "dark" && normalized === "#1a1410" && auto === "#fffdf9") return true;
    return false;
  };

  const pruneForeground = (
    theme: "light" | "dark",
    key: "accentForegroundHexLight" | "accentForegroundHexDark",
  ) => {
    const override = readOptionalAccentHex(colors[key]);
    if (!override) return;
    const accent = resolveSalonAccentHex(next, theme);
    if (!isStaleForegroundOverride(theme, override, accent)) {
      next[key] = override;
    }
  };

  pruneForeground("light", "accentForegroundHexLight");
  pruneForeground("dark", "accentForegroundHexDark");
  return next;
}

export function resolveSalonAccentForeground(colors: SalonBrandColors, theme: "light" | "dark"): string {
  const accent = resolveSalonAccentHex(colors, theme);
  const override =
    theme === "light" ? readOptionalAccentHex(colors.accentForegroundHexLight) : readOptionalAccentHex(colors.accentForegroundHexDark);
  return override ?? accentForeground(accent);
}

export function salonBrandThemeStyle(colors: SalonBrandColors): CSSProperties {
  const lightAccent = resolveSalonAccentHex(colors, "light");
  const darkAccent = resolveSalonAccentHex(colors, "dark");
  const lightFg = resolveSalonAccentForeground(colors, "light");
  const darkFg = resolveSalonAccentForeground(colors, "dark");
  return {
    ["--salon-accent-light" as string]: lightAccent,
    ["--salon-accent-dark" as string]: darkAccent,
    ["--salon-accent-fg-light" as string]: lightFg,
    ["--salon-accent-fg-dark" as string]: darkFg,
  };
}

export function salonThemeStyle(accentHex: string | SalonBrandColors): CSSProperties {
  if (typeof accentHex === "string") {
    return salonBrandThemeStyle({ accentColorHex: normalizeHex(accentHex) });
  }
  return salonBrandThemeStyle(accentHex);
}

const HEX6 = /^#[0-9a-fA-F]{6}$/;

function cssVarHex(style: CSSProperties, key: string): string {
  const value = style[key as keyof CSSProperties];
  return typeof value === "string" && HEX6.test(value) ? value.slice(1).toLowerCase() : "c9a27a";
}

export function brandThemeHref(
  colors?: string | SalonBrandColors | null,
  opts: { scope?: "root" | "preview"; heroText?: string } = {},
): string {
  const q = new URLSearchParams();
  if (colors) {
    const palette = typeof colors === "string" ? { accentColorHex: normalizeHex(colors) } : colors;
    const style = salonBrandThemeStyle(palette);
    q.set("al", cssVarHex(style, "--salon-accent-light"));
    q.set("ad", cssVarHex(style, "--salon-accent-dark"));
    q.set("fl", cssVarHex(style, "--salon-accent-fg-light"));
    q.set("fd", cssVarHex(style, "--salon-accent-fg-dark"));
  }
  if (opts.scope === "preview") q.set("scope", "preview");
  const hero = opts.heroText ? normalizeHex(opts.heroText, "") : "";
  if (hero && HEX6.test(hero)) q.set("ht", hero.slice(1));
  return `/csp-theme?${q.toString()}`;
}

const BRAND_THEME_LINK_ID = "bookslot-csp-brand-theme";

function applyBrandThemeStylesheet(href: string) {
  if (typeof document === "undefined" || !document.head) return;
  let link = document.getElementById(BRAND_THEME_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement("link");
    link.id = BRAND_THEME_LINK_ID;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export const SALON_BRAND_VARS_STORAGE_KEY = "bookslot_salon_brand_vars";
export const SALON_BRAND_COLORS_STORAGE_KEY = "bookslot_salon_brand_colors";

function persistSalonBrandSnapshot(colors: SalonBrandColors) {
  if (typeof sessionStorage === "undefined") return;
  const pruned = pruneSalonBrandColors(colors);
  const style = salonBrandThemeStyle(pruned);
  try {
    sessionStorage.setItem(SALON_BRAND_COLORS_STORAGE_KEY, JSON.stringify(pruned));
    sessionStorage.setItem(SALON_BRAND_VARS_STORAGE_KEY, JSON.stringify(style));
  } catch {
    /* quota / private mode */
  }
}

export function persistSalonBrandFromWorkspace(source: SalonBrandColorSource) {
  if (!salonBrandSourceHasCustom(source)) return;
  persistSalonBrandSnapshot(workspaceBrandColors(source));
}

export function peekPersistedSalonBrandColors(): SalonBrandColors | undefined {
  if (typeof sessionStorage === "undefined") return undefined;
  try {
    const raw = sessionStorage.getItem(SALON_BRAND_COLORS_STORAGE_KEY);
    if (!raw) return undefined;
    return pruneSalonBrandColors(JSON.parse(raw) as SalonBrandColors);
  } catch {
    return undefined;
  }
}

/** Prefer workspace/API colors, then the last painted salon, never a one-frame cream default. */
export function resolveCachedSalonBrandColors(source?: SalonBrandColorSource | null): SalonBrandColors {
  const fromSource = workspaceBrandColors(source ?? {});
  if (salonBrandSourceHasCustom(source)) return fromSource;
  return peekPersistedSalonBrandColors() ?? fromSource;
}

export function publishSalonBrandThemeVars(colors: SalonBrandColors, _root?: HTMLElement) {
  persistSalonBrandSnapshot(colors);
  applyBrandThemeStylesheet(brandThemeHref(colors));
}

export function clearSalonBrandThemeVars(_root?: HTMLElement) {
  if (typeof document === "undefined") return;
  document.getElementById(BRAND_THEME_LINK_ID)?.remove();
}

const WORKSPACE_ACCENT_EVENT = "bookslot:workspace-accent";

function browserWindow(): Window | undefined {
  if (typeof globalThis === "undefined") return undefined;
  return (globalThis as { window?: Window }).window;
}

function asBrandColors(value: string | SalonBrandColors): SalonBrandColors {
  if (typeof value === "string") return pruneSalonBrandColors({ accentColorHex: normalizeHex(value) });
  return pruneSalonBrandColors(value);
}

/** Push saved workspace brand colors so AdminShell can apply them without a reload. */
export function publishWorkspaceAccent(value: string | SalonBrandColors) {
  browserWindow()?.dispatchEvent(new CustomEvent(WORKSPACE_ACCENT_EVENT, { detail: asBrandColors(value) }));
}

export function subscribeWorkspaceAccent(onAccent: (colors: SalonBrandColors) => void): () => void {
  const win = browserWindow();
  if (!win) return () => {};
  const handler = (event: Event) => {
    const detail = (event as CustomEvent<unknown>).detail;
    if (typeof detail === "string") {
      onAccent(asBrandColors(detail));
      return;
    }
    if (detail && typeof detail === "object") onAccent(asBrandColors(detail as SalonBrandColors));
  };
  win.addEventListener(WORKSPACE_ACCENT_EVENT, handler);
  return () => win.removeEventListener(WORKSPACE_ACCENT_EVENT, handler);
}

export function normalizeHex(hex: string, fallback = "#c9a27a"): string {
  return parseFlexibleHex(hex) ?? fallback;
}
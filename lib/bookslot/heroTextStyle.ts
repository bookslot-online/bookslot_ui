import type { CSSProperties } from "react";
import { pickLocaleOverride, pickOwnerText } from "@/lib/bookslot/localized";
import { accentForeground, normalizeHex } from "@/lib/theme/salonAccent";

export const HERO_TEXT_MODES = ["nothing", "glass", "clear", "plaque"] as const;
export type HeroTextMode = (typeof HERO_TEXT_MODES)[number];

export const HERO_TEXT_SIZES = ["s", "m", "l"] as const;
export type HeroTextSize = (typeof HERO_TEXT_SIZES)[number];

export const HERO_TEXT_COLOR_LIGHT = "#fffdf9";
export const HERO_TEXT_COLOR_DARK = "#1a1410";

const LEGACY_MODES: Record<string, HeroTextMode> = {
  auto: "glass",
  light: "glass",
  dark: "glass",
};

export function isHeroTextMode(value: string | null | undefined): value is HeroTextMode {
  return !!value && (HERO_TEXT_MODES as readonly string[]).includes(value);
}

export function isHeroTextSize(value: string | null | undefined): value is HeroTextSize {
  return !!value && (HERO_TEXT_SIZES as readonly string[]).includes(value);
}

export function normalizeHeroTextMode(value?: string | null): HeroTextMode {
  if (!value) return "glass";
  const raw = value.trim().toLowerCase();
  if (isHeroTextMode(raw)) return raw;
  return LEGACY_MODES[raw] ?? "glass";
}

export function normalizeHeroTextSize(value?: string | null): HeroTextSize {
  return isHeroTextSize(value) ? value : "m";
}

/** Checkbox off hides the line; empty owner copy stays blank; missing override uses fallback. */
export function resolveOptionalHeroLine(
  enabled: boolean | undefined | null,
  override: string | undefined,
  fallback: string,
): string {
  if (enabled === false) return "";
  if (override === undefined) return fallback.trim();
  return override.trim();
}

/** Checkbox off hides; blank translation slots use the built-in line for this locale. */
export function resolveOptionalLocalizedHeroLine(
  enabled: boolean | undefined | null,
  map: Record<string, string> | undefined,
  locale: string,
  fallback: string,
): string {
  if (enabled === false) return "";
  const override = pickLocaleOverride(map, locale);
  if (override) return override;
  return fallback.trim();
}

export function resolveVisitorHeroTitle(map: Record<string, string> | undefined, locale: string): string {
  const override = pickLocaleOverride(map, locale);
  if (override !== undefined) return override;
  return pickOwnerText(map).trim();
}

export function resolveVisitorHeroCity(
  map: Record<string, string> | undefined,
  legacyCity: string | undefined,
  locale: string,
): string {
  const override = pickLocaleOverride(map, locale);
  if (override !== undefined) return override;
  return (legacyCity ?? "").trim();
}

export function defaultHeroTextColor(_mode: HeroTextMode = "glass"): string {
  return HERO_TEXT_COLOR_LIGHT;
}

export function normalizeHeroTextColor(value?: string | null, mode: HeroTextMode = "glass"): string {
  return normalizeHex(value ?? "", defaultHeroTextColor(mode));
}

export function heroTextStyleVars(mode: HeroTextMode, size: HeroTextSize, color: string): CSSProperties {
  const text = normalizeHeroTextColor(color, mode);
  const plaque = accentForeground(text);
  return {
    ["--hero-size" as string]: size,
    ["--hero-text" as string]: text,
    ["--hero-plaque" as string]: plaque,
    ["--hero-text-muted" as string]: `color-mix(in srgb, ${text} 86%, transparent)`,
    ["--hero-text-faint" as string]: `color-mix(in srgb, ${text} 68%, transparent)`,
    ["--hero-kicker" as string]: `color-mix(in srgb, var(--accent) 42%, ${text})`,
    ["--hero-title-shadow" as string]:
      plaque === HERO_TEXT_COLOR_DARK ? "0 12px 40px color-mix(in srgb, #14110f 45%, transparent)" : "none",
  };
}

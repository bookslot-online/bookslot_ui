"use client";

import { MoonStar, SunMedium } from "lucide-react";
import {
  SALON_ACCENT_PRESETS,
  SALON_DARK_THEME_FILL_PRESETS,
  SALON_LIGHT_THEME_FILL_PRESETS,
  normalizeHex,
  parseFlexibleHex,
  resolveSalonAccentForeground,
  resolveSalonAccentHex,
  type SalonAccentPreset,
  type SalonBrandColors,
} from "@/lib/theme/salonAccent";

type ThemeId = "light" | "dark";

function ThemeColorRow({
  label,
  value,
  onChange,
  autoValue,
  autoLabel,
  onAuto,
  usingAuto,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  autoValue: string;
  autoLabel: string;
  onAuto: () => void;
  usingAuto: boolean;
}) {
  const shown = usingAuto ? autoValue : value;
  return (
    <div className="space-y-1.5">
      <span className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground">
        <span>{label}</span>
        {!usingAuto ? (
          <button type="button" className="text-[var(--accent)] underline-offset-2 hover:underline" onClick={onAuto}>
            {autoLabel}
          </button>
        ) : null}
      </span>
      <span className="flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-[var(--surface-border)] bg-transparent p-1"
          value={shown}
          onChange={(e) => onChange(normalizeHex(e.target.value))}
        />
        <input
          className="min-w-0 flex-1 rounded-lg border border-[var(--surface-border)] bg-transparent px-2.5 py-2 font-mono text-xs uppercase tracking-wide"
          value={shown.toUpperCase()}
          spellCheck={false}
          onChange={(e) => {
            const next = parseFlexibleHex(e.target.value);
            if (next) onChange(next);
          }}
        />
      </span>
    </div>
  );
}

function ThemeFillQuickPick({
  presets,
  currentHex,
  ariaLabel,
  onPick,
}: {
  presets: SalonAccentPreset[];
  currentHex: string;
  ariaLabel: string;
  onPick: (hex: string) => void;
}) {
  return (
    <ul className="flex flex-wrap gap-1.5" role="group" aria-label={ariaLabel}>
      {presets.map((p) => {
        const hex = normalizeHex(p.hex);
        const selected = currentHex === hex;
        return (
          <li key={p.id}>
            <button
              type="button"
              title={p.name}
              aria-label={p.name}
              aria-pressed={selected}
              className="h-8 w-8 rounded-lg border-2 transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--ring)] focus-visible:ring-offset-2"
              style={{
                background: hex,
                borderColor: selected ? "var(--accent)" : "color-mix(in srgb, var(--foreground) 12%, transparent)",
              }}
              onClick={() => onPick(hex)}
            />
          </li>
        );
      })}
    </ul>
  );
}

function ThemeCard({
  theme,
  title,
  colors,
  onThemeColors,
  fillLabel,
  textLabel,
  fillResetLabel,
  textAutoLabel,
  bookLabel,
  quickPickLabel,
  fillPresets,
}: {
  theme: ThemeId;
  title: string;
  colors: SalonBrandColors;
  onThemeColors: (next: SalonBrandColors) => void;
  fillLabel: string;
  textLabel: string;
  fillResetLabel: string;
  textAutoLabel: string;
  bookLabel: string;
  quickPickLabel: string;
  fillPresets: SalonAccentPreset[];
}) {
  const accent = resolveSalonAccentHex(colors, theme);
  const autoText = resolveSalonAccentForeground(colors, theme);
  const fillKey = theme === "light" ? "accentColorHexLight" : "accentColorHexDark";
  const textKey = theme === "light" ? "accentForegroundHexLight" : "accentForegroundHexDark";
  const fillOverride = colors[fillKey];
  const textOverride = colors[textKey];
  const baseAccent = normalizeHex(colors.accentColorHex ?? "#c9a27a");
  const usingDefaultFill = !fillOverride;
  const usingAutoText = !textOverride;
  const Icon = theme === "light" ? SunMedium : MoonStar;

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--foreground)_3%,transparent)] p-3.5">
      <p className="flex items-center gap-2 text-sm font-semibold tracking-tight">
        <Icon className="size-4 text-[var(--accent)]" strokeWidth={1.75} aria-hidden />
        {title}
      </p>
      <ThemeFillQuickPick
        presets={fillPresets}
        currentHex={accent}
        ariaLabel={quickPickLabel}
        onPick={(hex) =>
          onThemeColors({
            ...colors,
            [fillKey]: hex,
            [textKey]: undefined,
          })
        }
      />
      <ThemeColorRow
        label={fillLabel}
        value={fillOverride ? normalizeHex(fillOverride) : accent}
        usingAuto={usingDefaultFill}
        autoValue={baseAccent}
        autoLabel={fillResetLabel}
        onAuto={() => onThemeColors({ ...colors, [fillKey]: undefined })}
        onChange={(hex) => onThemeColors({ ...colors, [fillKey]: hex })}
      />
      <ThemeColorRow
        label={textLabel}
        value={textOverride ? normalizeHex(textOverride) : autoText}
        usingAuto={usingAutoText}
        autoValue={autoText}
        autoLabel={textAutoLabel}
        onAuto={() => onThemeColors({ ...colors, [textKey]: undefined })}
        onChange={(hex) => onThemeColors({ ...colors, [textKey]: hex })}
      />
      <button
        type="button"
        className="btn-primary mt-1 w-full text-sm"
        tabIndex={-1}
        style={{ background: accent, color: textOverride ? normalizeHex(textOverride) : autoText }}
      >
        {bookLabel}
      </button>
    </div>
  );
}

export function SalonBrandThemeFieldset({
  colors,
  onColors,
  customHexLabel,
  themeLightLabel,
  themeDarkLabel,
  fillLabel,
  textLabel,
  fillResetLabel,
  textAutoLabel,
  bookLabel,
  quickPickLabel,
}: {
  colors: SalonBrandColors;
  onColors: (next: SalonBrandColors) => void;
  customHexLabel: string;
  themeLightLabel: string;
  themeDarkLabel: string;
  fillLabel: string;
  textLabel: string;
  fillResetLabel: string;
  textAutoLabel: string;
  bookLabel: string;
  quickPickLabel: string;
}) {
  const base = normalizeHex(colors.accentColorHex ?? "#c9a27a");

  function pickBrand(hex: string) {
    const n = normalizeHex(hex);
    onColors({
      ...colors,
      accentColorHex: n,
      accentColorHexLight: undefined,
      accentColorHexDark: undefined,
      accentForegroundHexLight: undefined,
      accentForegroundHexDark: undefined,
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-1.5">
        <span className="text-center text-sm">{customHexLabel}</span>
        <div className="flex items-center justify-center gap-2">
          <input
            type="color"
            aria-label={customHexLabel}
            className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-[var(--surface-border)] bg-transparent p-1"
            value={base}
            onChange={(e) => pickBrand(e.target.value)}
          />
          <input
            aria-label={customHexLabel}
            className="w-[9.75rem] rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 font-mono text-sm uppercase tracking-wide"
            value={base.toUpperCase()}
            placeholder="#C9A27A"
            spellCheck={false}
            onChange={(e) => {
              const next = parseFlexibleHex(e.target.value);
              if (next) pickBrand(next);
            }}
          />
        </div>
      </div>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {SALON_ACCENT_PRESETS.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              title={p.name}
              className="h-9 w-9 rounded-lg border-2 border-transparent ring-offset-2 transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
              style={{
                background: p.hex,
                borderColor: base === normalizeHex(p.hex) ? "var(--accent)" : "transparent",
              }}
              onClick={() => pickBrand(p.hex)}
            />
          </li>
        ))}
      </ul>
      <div className="grid gap-3 sm:grid-cols-2">
        <ThemeCard
          theme="light"
          title={themeLightLabel}
          colors={colors}
          onThemeColors={onColors}
          fillLabel={fillLabel}
          textLabel={textLabel}
          fillResetLabel={fillResetLabel}
          textAutoLabel={textAutoLabel}
          bookLabel={bookLabel}
          quickPickLabel={quickPickLabel}
          fillPresets={SALON_LIGHT_THEME_FILL_PRESETS}
        />
        <ThemeCard
          theme="dark"
          title={themeDarkLabel}
          colors={colors}
          onThemeColors={onColors}
          fillLabel={fillLabel}
          textLabel={textLabel}
          fillResetLabel={fillResetLabel}
          textAutoLabel={textAutoLabel}
          bookLabel={bookLabel}
          quickPickLabel={quickPickLabel}
          fillPresets={SALON_DARK_THEME_FILL_PRESETS}
        />
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {(["light", "dark"] as const).map((theme) => {
          const accent = resolveSalonAccentHex(colors, theme);
          const fg = resolveSalonAccentForeground(colors, theme);
          const panelClass = theme === "light" ? "bg-[#f7f3ef] text-[#1f1814]" : "bg-[#12100e] text-[#f3ebe3]";
          return (
            <div
              key={theme}
              className={`rounded-xl border p-3 ${panelClass}`}
              style={{ borderColor: `color-mix(in srgb, ${accent} ${theme === "light" ? "22%" : "20%"}, transparent)` }}
            >
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] opacity-70">
                {theme === "light" ? themeLightLabel : themeDarkLabel}
              </p>
              <button
                type="button"
                className="mt-2 w-full rounded-full px-4 py-2 text-sm font-semibold shadow-sm"
                tabIndex={-1}
                style={{ background: accent, color: fg }}
              >
                {bookLabel}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
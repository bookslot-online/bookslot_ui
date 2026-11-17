"use client";

import { Palette } from "lucide-react";
import { SALON_ACCENT_PRESETS } from "@/lib/theme/salonAccent";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";

const SWATCHES = SALON_ACCENT_PRESETS.slice(0, 5);

export function StepVisual({
  copy,
  logoUrl,
  heroUrl,
  accent,
  onLogoUrl,
  onHeroUrl,
  onAccent,
}: {
  copy: OnboardingCopy;
  logoUrl: string;
  heroUrl: string;
  accent: string;
  onLogoUrl: (value: string) => void;
  onHeroUrl: (value: string) => void;
  onAccent: (value: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Palette className="size-5 text-[var(--accent)]" aria-hidden />
        <h2 className="text-xl font-semibold">{copy.visualTitle}</h2>
      </div>
      <label className="block text-sm font-medium">
        {copy.logoUrl}
        <input
          className="field-control focus-ring mt-2"
          value={logoUrl}
          onChange={(ev) => onLogoUrl(ev.target.value)}
          inputMode="url"
        />
      </label>
      <label className="block text-sm font-medium">
        {copy.heroUrl}
        <input
          className="field-control focus-ring mt-2"
          value={heroUrl}
          onChange={(ev) => onHeroUrl(ev.target.value)}
          inputMode="url"
        />
      </label>
      <fieldset>
        <legend className="text-sm font-medium">{copy.accent}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {SWATCHES.map((swatch) => {
            const selected = accent.toLowerCase() === swatch.hex.toLowerCase();
            return (
              <button
                key={swatch.id}
                type="button"
                className="focus-ring size-10 rounded-full border"
                style={{
                  background: swatch.hex,
                  borderColor: selected ? "var(--foreground)" : "var(--surface-border)",
                  boxShadow: selected ? "0 0 0 2px var(--background), 0 0 0 4px var(--foreground)" : undefined,
                }}
                aria-pressed={selected}
                aria-label={swatch.name}
                onClick={() => onAccent(swatch.hex)}
              />
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

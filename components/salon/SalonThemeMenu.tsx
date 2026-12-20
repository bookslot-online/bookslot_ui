"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Palette, RotateCcw, Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "@/lib/theme/AppThemeProvider";
import {
  SALON_ACCENT_PRESETS,
  readSalonAccentOverride,
  writeSalonAccentOverride,
  normalizeHex,
} from "@/lib/theme/salonAccent";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { accentSwatchClass } from "@/lib/csp/styleClasses";

export function SalonThemeMenu({
  brandAccent,
  currentAccent,
  onAccentChange,
  copy,
  embedded = false,
}: {
  brandAccent: string;
  currentAccent: string;
  onAccentChange: (hex: string, fromOverride: boolean) => void;
  copy: UiCopy;
  embedded?: boolean;
}) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = readSalonAccentOverride();
    if (stored) onAccentChange(stored, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- bootstrap override once
  }, []);

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  function pickAccent(hex: string) {
    const n = normalizeHex(hex);
    writeSalonAccentOverride(n);
    onAccentChange(n, true);
  }

  function resetBrand() {
    writeSalonAccentOverride(null);
    onAccentChange(normalizeHex(brandAccent), false);
  }

  const usingOverride = normalizeHex(currentAccent) !== normalizeHex(brandAccent);

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        className={`salon-theme-trigger focus-ring${embedded ? " salon-theme-trigger--embedded" : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={copy.ariaThemeMenu}
        onClick={() => setOpen((v) => !v)}
      >
        <Palette size={17} aria-hidden />
        <span
          className="salon-theme-swatch accent-swatch"
          aria-hidden
        />
      </button>

      {open && (
        <div id={panelId} className="salon-theme-panel glass-panel-strong" role="dialog" aria-label={copy.ariaAppearance}>
          <p className="section-label">{copy.themeAppearance}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className="btn-secondary focus-ring flex-1 px-2 py-2 text-xs"
              onClick={() => setTheme("system")}
              data-active={!theme || theme === "system" ? "true" : undefined}
            >
              <Monitor size={14} className="inline mr-1.5" aria-hidden />
              {copy.themeSystem}
            </button>
            <button
              type="button"
              className="btn-secondary focus-ring flex-1 px-2 py-2 text-xs"
              onClick={() => setTheme("light")}
              data-active={theme === "light" ? "true" : undefined}
            >
              <Sun size={14} className="inline mr-1.5" aria-hidden />
              {copy.themeLight}
            </button>
            <button
              type="button"
              className="btn-secondary focus-ring flex-1 px-2 py-2 text-xs"
              onClick={() => setTheme("dark")}
              data-active={theme === "dark" ? "true" : undefined}
            >
              <Moon size={14} className="inline mr-1.5" aria-hidden />
              {copy.themeDark}
            </button>
          </div>

          <p className="section-label mt-5">{copy.themeAccent}</p>
          <ul className="salon-accent-grid mt-2">
            {SALON_ACCENT_PRESETS.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  className="salon-accent-chip focus-ring"
                  title={p.name}
                  aria-label={p.name}
                  aria-pressed={normalizeHex(currentAccent) === normalizeHex(p.hex)}
                  onClick={() => pickAccent(p.hex)}
                >
                  <span className={`salon-accent-chip-fill ${accentSwatchClass(p.hex)}`} />
                </button>
              </li>
            ))}
          </ul>

          <button
            type="button"
            className="btn-ghost focus-ring mt-3 w-full text-xs"
            disabled={!usingOverride}
            onClick={() => {
              resetBrand();
              setOpen(false);
            }}
          >
            <RotateCcw size={14} className="inline mr-1.5" aria-hidden />
            {copy.themeResetBrand}
          </button>
        </div>
      )}
    </div>
  );
}

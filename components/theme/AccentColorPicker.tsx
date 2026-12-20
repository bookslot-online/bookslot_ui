"use client";

import { useEffect, useState } from "react";
import { SALON_ACCENT_PRESETS, normalizeHex, parseFlexibleHex } from "@/lib/theme/salonAccent";
import { accentSwatchClass } from "@/lib/csp/styleClasses";

export function AccentColorPicker({
  accent,
  onAccent,
  customHexLabel,
  align = "center",
}: {
  accent: string;
  onAccent: (hex: string) => void;
  customHexLabel: string;
  align?: "start" | "center";
}) {
  const [hexDraft, setHexDraft] = useState(() => normalizeHex(accent).toUpperCase());

  useEffect(() => {
    setHexDraft(normalizeHex(accent).toUpperCase());
  }, [accent]);

  return (
    <div className={`flex flex-col gap-3 ${align === "start" ? "items-start" : "items-center"}`}>
      <div className={`flex flex-col gap-1.5 ${align === "start" ? "items-start" : "items-center"}`}>
        <span className={`text-sm ${align === "start" ? "text-left" : "text-center"}`}>{customHexLabel}</span>
        <div className="flex items-center justify-center gap-2">
          <input
            type="color"
            aria-label={customHexLabel}
            className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-[var(--surface-border)] bg-transparent p-1"
            value={normalizeHex(accent)}
            onChange={(e) => onAccent(normalizeHex(e.target.value))}
          />
          <input
            aria-label={customHexLabel}
            className="w-[9.75rem] rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 font-mono text-sm uppercase tracking-wide"
            value={hexDraft}
            placeholder="#C9A27A"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            onChange={(e) => {
              const raw = e.target.value;
              setHexDraft(raw);
              const next = parseFlexibleHex(raw);
              if (next) onAccent(next);
            }}
            onBlur={() => setHexDraft(normalizeHex(accent).toUpperCase())}
          />
        </div>
      </div>
      <ul className={`flex flex-wrap items-center gap-2 ${align === "start" ? "justify-start" : "justify-center"}`}>
        {SALON_ACCENT_PRESETS.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              title={p.name}
              className={`h-9 w-9 rounded-lg border-2 ring-offset-2 transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${accentSwatchClass(p.hex)} ${
                normalizeHex(accent) === normalizeHex(p.hex) ? "border-[var(--accent)]" : "border-transparent"
              }`}
              onClick={() => onAccent(p.hex)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}

"use client";

import { Maximize2, Scan } from "lucide-react";
import type { HeroFit } from "@/lib/bookslot/heroSlideLayout";

export function HeroFitControls({
  fit,
  title,
  containLabel,
  coverLabel,
  containHint,
  coverHint,
  onChange,
}: {
  fit: HeroFit;
  title: string;
  containLabel: string;
  coverLabel: string;
  containHint: string;
  coverHint: string;
  onChange: (fit: HeroFit) => void;
}) {
  const options = [
    { value: "contain" as const, label: containLabel, hint: containHint, Icon: Scan },
    { value: "cover" as const, label: coverLabel, hint: coverHint, Icon: Maximize2 },
  ];

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{title}</legend>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={title}>
        {options.map(({ value, label, hint, Icon }) => {
          const selected = fit === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(value)}
              className={`flex min-h-[5.5rem] flex-col items-start gap-1 rounded-2xl border px-3 py-3 text-left transition-colors ${
                selected
                  ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
                  : "border-[var(--surface-border)] hover:border-[var(--accent)]"
              }`}
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold tracking-tight">
                <Icon className="size-4 shrink-0" strokeWidth={2} aria-hidden />
                {label}
              </span>
              <span className="text-xs leading-snug text-muted-foreground">{hint}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

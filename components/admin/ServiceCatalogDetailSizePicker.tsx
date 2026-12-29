"use client";

import type { ReactNode } from "react";
import type { ServiceCatalogDetailSize } from "@/lib/bookslot/serviceCatalogLayout";
import { SERVICE_CATALOG_DETAIL_SIZES } from "@/lib/bookslot/serviceCatalogLayout";

type SizeCopy = {
  compact: string;
  standard: string;
  spacious: string;
  compactHint: string;
  standardHint: string;
  spaciousHint: string;
};

function PreviewWireframe({ size, compact }: { size: ServiceCatalogDetailSize; compact?: boolean }) {
  const copyLines = size === "compact" ? 2 : size === "spacious" ? 4 : 3;
  const photoClass =
    size === "compact"
      ? "min-h-[1.35rem]"
      : size === "spacious"
        ? "min-h-[2.35rem]"
        : "min-h-[1.85rem]";
  return (
    <div
      className={`pointer-events-none flex w-full gap-1 rounded-md border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_70%,var(--surface))] p-1 ${compact ? "min-h-[2.75rem]" : "h-9"}`}
      aria-hidden
    >
      <div
        className={`w-[42%] shrink-0 self-stretch rounded-sm bg-[color-mix(in_srgb,var(--accent)_28%,var(--background))] ${photoClass}`}
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-0.5">
        <div className="h-1.5 w-3/5 rounded-full bg-[color-mix(in_srgb,var(--foreground)_22%,transparent)]" />
        {Array.from({ length: copyLines }, (_, i) => (
          <div
            key={i}
            className={`h-1 rounded-full bg-[color-mix(in_srgb,var(--foreground)_12%,transparent)] ${i === copyLines - 1 ? "w-line-short" : "w-line-full"}`}
          />
        ))}
        <div className="mt-0.5 h-2 w-1/3 rounded-full bg-[color-mix(in_srgb,var(--accent)_45%,transparent)]" />
      </div>
    </div>
  );
}

export function ServiceCatalogDetailSizePicker({
  value,
  disabled,
  onChange,
  legend,
  hint,
  copy,
  compact = false,
}: {
  value: ServiceCatalogDetailSize;
  disabled?: boolean;
  onChange: (next: ServiceCatalogDetailSize) => void;
  legend: string;
  hint: string;
  copy: SizeCopy;
  compact?: boolean;
}): ReactNode {
  const labels: Record<ServiceCatalogDetailSize, string> = {
    compact: copy.compact,
    standard: copy.standard,
    spacious: copy.spacious,
  };
  const hints: Record<ServiceCatalogDetailSize, string> = {
    compact: copy.compactHint,
    standard: copy.standardHint,
    spacious: copy.spaciousHint,
  };

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium tracking-tight">{legend}</legend>
      <p className={compact ? "mt-0.5 text-xs leading-snug text-muted-foreground" : "sr-only"}>{hint}</p>
      <div
        className={`grid grid-cols-3 gap-2 ${compact ? "mt-2" : "mt-3 gap-3"}`}
        role="radiogroup"
        aria-label={legend}
      >
        {SERVICE_CATALOG_DETAIL_SIZES.map((size) => {
          const selected = value === size;
          return (
            <button
              key={size}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              onClick={() => onChange(size)}
              title={hints[size]}
              className={`flex flex-col text-left transition-colors ${
                compact ? "gap-1.5 rounded-xl border px-2 py-2" : "gap-2 rounded-2xl border px-3 py-2.5"
              } ${
                selected
                  ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                  : "border-[var(--surface-border)] hover:border-[color-mix(in_srgb,var(--accent)_55%,var(--surface-border))]"
              }`}
            >
              <PreviewWireframe size={size} compact={compact} />
              <span className={`font-medium leading-tight tracking-tight ${compact ? "text-xs" : "text-sm"}`}>
                {labels[size]}
              </span>
              <span className="sr-only">{hints[size]}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
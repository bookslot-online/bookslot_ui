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

function PreviewWireframe({ size }: { size: ServiceCatalogDetailSize }) {
  const copyLines = size === "compact" ? 2 : size === "spacious" ? 5 : 3;
  return (
    <div
      className="pointer-events-none flex h-10 w-full gap-1 rounded-md border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_70%,var(--surface))] p-1"
      aria-hidden
    >
      <div className="w-[42%] shrink-0 rounded-sm bg-[color-mix(in_srgb,var(--accent)_28%,var(--background))]" />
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
}: {
  value: ServiceCatalogDetailSize;
  disabled?: boolean;
  onChange: (next: ServiceCatalogDetailSize) => void;
  legend: string;
  hint: string;
  copy: SizeCopy;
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
      <legend className="mb-1.5 text-xs text-muted-foreground">{legend}</legend>
      <p className="sr-only">{hint}</p>
      <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label={legend}>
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
              className={`flex flex-col gap-1.5 rounded-xl border px-2 py-2 text-left transition-colors ${
                selected
                  ? "border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                  : "border-[var(--surface-border)] hover:border-[color-mix(in_srgb,var(--accent)_55%,var(--surface-border))]"
              }`}
            >
              <PreviewWireframe size={size} />
              <span className="text-xs font-medium leading-tight">{labels[size]}</span>
              <span className="sr-only">{hints[size]}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
"use client";

import { ServiceCatalogDetailSizePicker } from "@/components/admin/ServiceCatalogDetailSizePicker";
import { CheckboxField } from "@/components/ui/Checkbox";
import { NumberField } from "@/components/ui/NumberField";
import type { ServiceCatalogDetailSize } from "@/lib/bookslot/serviceCatalogLayout";

export type ServiceCatalogLayoutCopy = {
  layoutTitle: string;
  layoutHint: string;
  enabled: string;
  enabledHint: string;
  minCount: string;
  minCountSuffix: string;
  minCountHint: string;
  minCountDecrease: string;
  minCountIncrease: string;
  detailSize: string;
  detailSizeHint: string;
  detailSizeCompact: string;
  detailSizeStandard: string;
  detailSizeSpacious: string;
  detailSizeCompactHint: string;
  detailSizeStandardHint: string;
  detailSizeSpaciousHint: string;
  saving: string;
  saved: string;
};

type Props = {
  statusLabel: string;
  pending: boolean;
  saved: boolean;
  enabled: boolean;
  onEnabledChange: (next: boolean) => void;
  minDraft: string;
  onMinDraftChange: (value: string) => void;
  onMinCommit: (raw?: string) => void;
  minMin: number;
  minMax: number;
  detailSize: ServiceCatalogDetailSize;
  onDetailSizeChange: (next: ServiceCatalogDetailSize) => void;
  copy: ServiceCatalogLayoutCopy;
};

const subPanelClass =
  "rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_55%,var(--surface))] px-4 py-3.5";

export function ServiceCatalogLayoutSettings({
  statusLabel,
  pending,
  saved,
  enabled,
  onEnabledChange,
  minDraft,
  onMinDraftChange,
  onMinCommit,
  minMin,
  minMax,
  detailSize,
  onDetailSizeChange,
  copy,
}: Props) {
  const status = pending ? copy.saving : saved ? copy.saved : statusLabel;

  return (
    <section
      className="glass-panel rounded-3xl p-6 md:p-8"
      aria-labelledby="service-layout-heading"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <header className="min-w-0 space-y-1">
          <h2 id="service-layout-heading" className="text-base font-semibold tracking-tight">
            {copy.layoutTitle}
          </h2>
          <p className="text-sm text-muted-foreground">{copy.layoutHint}</p>
        </header>
        <p
          className="shrink-0 text-xs font-medium text-muted-foreground sm:text-right"
          aria-live="polite"
        >
          {status}
        </p>
      </div>

      <div className="mt-5 space-y-3">
        <div className={subPanelClass}>
          <CheckboxField
            checked={enabled}
            disabled={pending}
            onChange={(e) => onEnabledChange(e.target.checked)}
            labelClassName="flex cursor-pointer items-start gap-2.5"
            checkboxClassName="mt-0.5"
            label={copy.enabled}
            description={copy.enabledHint}
          />
          {enabled ? (
            <div className="mt-3 border-l-2 border-[color-mix(in_srgb,var(--accent)_35%,var(--surface-border))] pl-3">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-sm font-medium tracking-tight">{copy.minCount}</span>
                <div className="w-[4.25rem] shrink-0">
                  <NumberField
                    min={minMin}
                    max={minMax}
                    step={1}
                    disabled={pending}
                    value={minDraft}
                    decreaseLabel={copy.minCountDecrease}
                    increaseLabel={copy.minCountIncrease}
                    onChange={onMinDraftChange}
                    onStep={(next) => onMinCommit(String(next))}
                    onBlur={() => onMinCommit()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        onMinCommit();
                      }
                    }}
                    aria-describedby="service-catalog-min-hint"
                  />
                </div>
                <span className="text-sm text-muted-foreground">{copy.minCountSuffix}</span>
              </div>
              <p id="service-catalog-min-hint" className="mt-1.5 text-xs leading-snug text-muted-foreground">
                {copy.minCountHint}
              </p>
            </div>
          ) : null}
        </div>

        <div className={subPanelClass}>
          <ServiceCatalogDetailSizePicker
            compact
            value={detailSize}
            disabled={pending}
            legend={copy.detailSize}
            hint={copy.detailSizeHint}
            copy={{
              compact: copy.detailSizeCompact,
              standard: copy.detailSizeStandard,
              spacious: copy.detailSizeSpacious,
              compactHint: copy.detailSizeCompactHint,
              standardHint: copy.detailSizeStandardHint,
              spaciousHint: copy.detailSizeSpaciousHint,
            }}
            onChange={onDetailSizeChange}
          />
        </div>
      </div>
    </section>
  );
}
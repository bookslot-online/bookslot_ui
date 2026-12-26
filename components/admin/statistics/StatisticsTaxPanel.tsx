"use client";

import { formatMinorUnits } from "@/lib/bookslot/localized";
import type { StatisticsRevenueByCurrencyDto } from "@/lib/bookslot/statisticsApi";
import { clampTaxPercent, estimatedTaxMinor } from "@/lib/bookslot/statisticsCsv";
import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";

export function StatisticsTaxPanel({
  taxDraft,
  onTaxDraft,
  onTaxBlur,
  revenueByCurrency,
  moneyLocale,
  admin,
  exporting,
  canExportVisits,
  canExportTax,
  onExportVisits,
  onExportTax,
}: {
  taxDraft: string;
  onTaxDraft: (value: string) => void;
  onTaxBlur: () => void;
  revenueByCurrency: StatisticsRevenueByCurrencyDto[];
  moneyLocale: string;
  admin: BookslotAdminTranslations;
  exporting: boolean;
  canExportVisits: boolean;
  canExportTax: boolean;
  onExportVisits: () => void;
  onExportTax: () => void;
}) {
  const taxPercent = clampTaxPercent(taxDraft);

  return (
    <section className="glass-panel min-w-0 rounded-2xl p-4 space-y-4 sm:p-5">
      <h2 className="text-base font-semibold tracking-tight">{admin.taxPeriodTitle}</h2>
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <label htmlFor="statistics-tax-percent" className="shrink-0 text-sm text-foreground/70">
          {admin.taxPercentLabel}
        </label>
        <div className="relative w-28 max-w-full">
          <input
            id="statistics-tax-percent"
            type="text"
            inputMode="decimal"
            className="field-control field-control-no-spin pr-7"
            value={taxDraft}
            onChange={(e) => onTaxDraft(e.target.value)}
            onBlur={onTaxBlur}
            aria-invalid={false}
          />
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-foreground/50">
            {admin.taxPercentSuffix}
          </span>
        </div>
      </div>
      <div className="space-y-1 text-sm">
        {revenueByCurrency.length === 0 ? (
          <p>
            {admin.estimatedTaxLabel}: {formatMinorUnits(0, undefined, moneyLocale)}
          </p>
        ) : (
          revenueByCurrency.map((row) => (
            <p key={row.currency}>
              {admin.estimatedTaxLabel} ({row.currency}):{" "}
              {formatMinorUnits(estimatedTaxMinor(row.confirmedRevenueMinor, taxPercent), row.currency, moneyLocale)}
            </p>
          ))
        )}
      </div>
      <p className="text-sm text-foreground/60">{admin.taxDisclaimer}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <button
          type="button"
          className="btn-secondary min-h-11 w-full sm:w-auto"
          disabled={exporting || !canExportVisits}
          onClick={onExportVisits}
        >
          {admin.exportVisits}
        </button>
        <button
          type="button"
          className="btn-secondary min-h-11 w-full sm:w-auto"
          disabled={!canExportTax}
          onClick={onExportTax}
        >
          {admin.exportTax}
        </button>
      </div>
    </section>
  );
}

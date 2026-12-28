"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { DateField } from "@/components/ui/DateField";
import type { StatisticsPeriodGrain } from "@/lib/bookslot/statisticsPeriod";
import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";

const GRAINS: { id: StatisticsPeriodGrain; labelKey: "month" | "quarter" | "year" | "customPeriod" }[] = [
  { id: "month", labelKey: "month" },
  { id: "quarter", labelKey: "quarter" },
  { id: "year", labelKey: "year" },
  { id: "custom", labelKey: "customPeriod" },
];

export function StatisticsFilterBar({
  title,
  grain,
  onGrain,
  offset,
  onOffset,
  isCurrentPeriod,
  currentPeriodLabel,
  rangeLabel,
  customFrom,
  customTo,
  onCustomFrom,
  onCustomTo,
  admin,
  exporting,
  canExport,
  onExport,
}: {
  title: string;
  grain: StatisticsPeriodGrain;
  onGrain: (grain: StatisticsPeriodGrain) => void;
  offset: number;
  onOffset: (offset: number) => void;
  isCurrentPeriod: boolean;
  currentPeriodLabel: string;
  rangeLabel: string;
  customFrom: string;
  customTo: string;
  onCustomFrom: (value: string) => void;
  onCustomTo: (value: string) => void;
  admin: BookslotAdminTranslations;
  exporting: boolean;
  canExport: boolean;
  onExport: () => void;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h1 className="section-title hidden md:block">{title}</h1>
        <button
          type="button"
          className="btn-secondary min-h-11 w-full sm:w-auto"
          disabled={exporting || !canExport}
          onClick={onExport}
        >
          {admin.exportVisits}
        </button>
      </div>

      <div className="control-pill w-max max-w-full overflow-x-auto">
        {GRAINS.map((item) => (
          <button
            key={item.id}
            type="button"
            data-active={grain === item.id ? "true" : "false"}
            className="focus-ring"
            onClick={() => onGrain(item.id)}
          >
            {admin[item.labelKey]}
          </button>
        ))}
      </div>

      {grain === "custom" ? (
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
          <label className="min-w-0 flex-1 text-sm text-foreground/70">
            {admin.periodFrom}
            <DateField className="mt-1 w-full" value={customFrom} onChange={onCustomFrom} />
          </label>
          <label className="min-w-0 flex-1 text-sm text-foreground/70">
            {admin.periodTo}
            <DateField className="mt-1 w-full" value={customTo} onChange={onCustomTo} />
          </label>
        </div>
      ) : (
        <div className="flex min-w-0 flex-col gap-2 md:flex-row md:flex-wrap md:items-center md:gap-4">
          <div
            role="group"
            aria-label={rangeLabel}
            className="glass-panel flex w-full items-center rounded-full p-1 md:inline-flex md:w-fit"
          >
            <button
              type="button"
              className="focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground active:scale-[0.96]"
              aria-label={admin.previous}
              onClick={() => onOffset(offset - 1)}
            >
              <ChevronLeft className="size-5" strokeWidth={2.25} />
            </button>
            <button
              type="button"
              aria-pressed={isCurrentPeriod}
              className={`focus-ring min-h-11 min-w-0 flex-1 rounded-full px-3 py-2 text-base font-semibold tracking-tight transition active:scale-[0.98] md:flex-none md:min-w-[6.75rem] md:px-4 md:text-sm ${
                isCurrentPeriod
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_4px_12px_color-mix(in_srgb,var(--accent)_30%,transparent)]"
                  : "text-foreground/85 hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground"
              }`}
              onClick={() => onOffset(0)}
            >
              {currentPeriodLabel}
            </button>
            <button
              type="button"
              className="focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground active:scale-[0.96]"
              aria-label={admin.next}
              onClick={() => onOffset(offset + 1)}
            >
              <ChevronRight className="size-5" strokeWidth={2.25} />
            </button>
          </div>
          <p className="min-w-0 text-[1.05rem] font-semibold tracking-tight text-foreground first-letter:uppercase">
            {rangeLabel}
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useId } from "react";
import { AppSelect } from "@/components/ui/AppSelect";
import type { StatisticsByServiceDto, StatisticsStatusFilter } from "@/lib/bookslot/statisticsApi";
import {
  serviceFilterOptions,
  statusFilterOptions,
} from "@/lib/bookslot/statisticsPresentation";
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
  status,
  onStatus,
  serviceId,
  onServiceId,
  serviceRows,
  admin,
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
  status: StatisticsStatusFilter;
  onStatus: (status: StatisticsStatusFilter) => void;
  serviceId: string;
  onServiceId: (serviceId: string) => void;
  serviceRows: StatisticsByServiceDto[];
  admin: BookslotAdminTranslations;
}) {
  const statusLabelId = useId();
  const serviceLabelId = useId();
  const statusOptions = statusFilterOptions(admin);
  const serviceOptions = serviceFilterOptions(serviceRows, admin.allServices);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <h1 className="section-title hidden md:block">{title}</h1>
        <div className="control-pill">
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
      </div>

      {grain === "custom" ? (
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row">
          <label className="min-w-0 flex-1 text-sm text-foreground/70">
            {admin.periodFrom}
            <input
              type="date"
              className="field-control mt-1 w-full"
              value={customFrom}
              onChange={(e) => onCustomFrom(e.target.value)}
            />
          </label>
          <label className="min-w-0 flex-1 text-sm text-foreground/70">
            {admin.periodTo}
            <input
              type="date"
              className="field-control mt-1 w-full"
              value={customTo}
              onChange={(e) => onCustomTo(e.target.value)}
            />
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

      <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="min-w-0 w-full text-sm text-foreground/70 sm:w-auto sm:min-w-[12rem] sm:flex-1">
          <p id={statusLabelId}>{admin.status}</p>
          <AppSelect
            className="mt-1 w-full"
            value={status}
            placeholder={admin.status}
            labelledBy={statusLabelId}
            options={statusOptions}
            onChange={(value) => onStatus(value as StatisticsStatusFilter)}
          />
        </div>
        <div className="min-w-0 w-full text-sm text-foreground/70 sm:w-auto sm:min-w-[12rem] sm:flex-1">
          <p id={serviceLabelId}>{admin.byServiceTitle}</p>
          <AppSelect
            className="mt-1 w-full"
            value={serviceId}
            placeholder={admin.allServices}
            labelledBy={serviceLabelId}
            options={serviceOptions}
            onChange={onServiceId}
          />
        </div>
      </div>
    </div>
  );
}

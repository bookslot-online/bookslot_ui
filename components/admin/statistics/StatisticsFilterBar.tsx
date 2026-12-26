"use client";

import { useId } from "react";
import { AppSelect } from "@/components/ui/AppSelect";
import type { StatisticsByServiceDto, StatisticsStatusFilter } from "@/lib/bookslot/statisticsApi";
import {
  serviceFilterOptions,
  statusFilterOptions,
} from "@/lib/bookslot/statisticsPresentation";
import type { StatisticsPeriodPreset } from "@/lib/bookslot/statisticsPeriod";
import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";

const PERIOD_PRESETS: { id: StatisticsPeriodPreset; labelKey: keyof BookslotAdminTranslations }[] = [
  { id: "this_month", labelKey: "thisMonth" },
  { id: "last_month", labelKey: "lastMonth" },
  { id: "this_quarter", labelKey: "thisQuarter" },
  { id: "last_quarter", labelKey: "lastQuarter" },
  { id: "this_year", labelKey: "thisYear" },
  { id: "last_year", labelKey: "lastYear" },
  { id: "custom", labelKey: "customPeriod" },
];

export function StatisticsFilterBar({
  preset,
  onPreset,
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
  preset: StatisticsPeriodPreset;
  onPreset: (preset: StatisticsPeriodPreset) => void;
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
    <section className="glass-panel rounded-2xl p-4 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0 space-y-3">
        <div className="overflow-x-auto">
          <div className="control-pill w-max">
            {PERIOD_PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                data-active={preset === item.id ? "true" : "false"}
                className="focus-ring"
                onClick={() => onPreset(item.id)}
              >
                {admin[item.labelKey]}
              </button>
            ))}
          </div>
        </div>
        {preset === "custom" ? (
          <div className="flex gap-3">
            <label className="text-sm text-foreground/70">
              {admin.periodFrom}
              <input
                type="date"
                className="field-control mt-1"
                value={customFrom}
                onChange={(e) => onCustomFrom(e.target.value)}
              />
            </label>
            <label className="text-sm text-foreground/70">
              {admin.periodTo}
              <input
                type="date"
                className="field-control mt-1"
                value={customTo}
                onChange={(e) => onCustomTo(e.target.value)}
              />
            </label>
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="min-w-[12rem] text-sm text-foreground/70">
          <p id={statusLabelId}>{admin.status}</p>
          <AppSelect
            className="mt-1 min-w-[12rem]"
            value={status}
            placeholder={admin.status}
            labelledBy={statusLabelId}
            options={statusOptions}
            onChange={(value) => onStatus(value as StatisticsStatusFilter)}
          />
        </div>
        <div className="min-w-[12rem] text-sm text-foreground/70">
          <p id={serviceLabelId}>{admin.byServiceTitle}</p>
          <AppSelect
            className="mt-1 min-w-[12rem]"
            value={serviceId}
            placeholder={admin.allServices}
            labelledBy={serviceLabelId}
            options={serviceOptions}
            onChange={onServiceId}
          />
        </div>
      </div>
    </section>
  );
}

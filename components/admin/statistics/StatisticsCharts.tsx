"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMinorUnits } from "@/lib/bookslot/localized";
import { fillTemplate, peakWeekdayIndex } from "@/lib/bookslot/statisticsComparison";
import type { StatisticsSummaryDto } from "@/lib/bookslot/statisticsApi";
import {
  timeSeriesChartPoints,
  weekdayChartPoints,
  type StatisticsChartPoint,
} from "@/lib/bookslot/statisticsPresentation";
import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";

export function StatisticsCharts({
  summary,
  admin,
  moneyLocale,
}: {
  summary: StatisticsSummaryDto;
  admin: BookslotAdminTranslations;
  moneyLocale: string;
}) {
  const weekday = weekdayChartPoints(summary.byWeekday, admin.weekdaysShort);
  const peakIndex = peakWeekdayIndex(summary.byWeekday);
  const peakLabel =
    peakIndex == null ? "" : fillTemplate(admin.peakWeekday, { day: admin.weekdays[peakIndex] ?? "" });
  const series = timeSeriesChartPoints(summary, moneyLocale);
  const currency = summary.byDayCurrency;
  const showMixedNote =
    summary.byDayCurrency == null && summary.byDay.some((d) => d.confirmedRevenueMinor > 0);

  return (
    <div className="grid min-w-0 gap-4 lg:grid-cols-5">
      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 lg:col-span-3">
        <h2 className="text-sm font-semibold tracking-tight">{admin.dailyChartTitle}</h2>
        {showMixedNote ? <p className="mt-1 text-sm text-foreground/60">{admin.mixedCurrencyNote}</p> : null}
        <RevenueBarChart data={series} moneyLocale={moneyLocale} currency={currency} />
      </section>

      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 lg:col-span-2">
        <h2 className="text-sm font-semibold tracking-tight">{admin.weekdayChartTitle}</h2>
        {peakLabel ? <p className="mt-1 text-sm text-foreground/60">{peakLabel}</p> : null}
        <WeekdayOccupancy points={weekday} />
      </section>
    </div>
  );
}

function WeekdayOccupancy({ points }: { points: StatisticsChartPoint[] }) {
  const max = Math.max(...points.map((point) => point.count), 1);
  return (
    <ul className="mt-4 space-y-2.5">
      {points.map((point) => (
        <li key={point.key} className="grid grid-cols-[2.25rem_1fr_1.75rem] items-center gap-2 text-sm">
          <span className="text-foreground/65">{point.label}</span>
          <div className="h-2 overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--foreground)_8%,transparent)]">
            <div
              className="h-2 rounded-full bg-[var(--accent)]"
              style={{ width: `${Math.round((point.count / max) * 100)}%` }}
            />
          </div>
          <span className="text-right tabular-nums font-medium">{point.count}</span>
        </li>
      ))}
    </ul>
  );
}

function RevenueBarChart({
  data,
  moneyLocale,
  currency,
}: {
  data: StatisticsChartPoint[];
  moneyLocale: string;
  currency: string | null;
}) {
  return (
    <div className="mt-3 h-52 min-w-0 text-foreground/45">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 4, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid
            vertical={false}
            stroke="color-mix(in srgb, var(--foreground) 10%, transparent)"
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "currentColor", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval="equidistantPreserveStart"
            minTickGap={12}
            padding={{ left: 0, right: 0 }}
          />
          <YAxis
            width={56}
            tick={{ fill: "currentColor", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(value: number) => formatAxisMoney(value, currency, moneyLocale)}
          />
          <Tooltip
            cursor={false}
            content={<RevenueChartTooltip moneyLocale={moneyLocale} currency={currency} />}
          />
          <Bar
            dataKey="revenueMinor"
            fill="var(--accent)"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
            activeBar={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function formatAxisMoney(value: number, currency: string | null, moneyLocale: string): string {
  if (!currency) return String(value);
  return formatMinorUnits(value, currency, moneyLocale);
}

function RevenueChartTooltip({
  active,
  payload,
  moneyLocale,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload: StatisticsChartPoint }>;
  moneyLocale: string;
  currency: string | null;
}) {
  if (!active || !payload?.[0]) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-strong)] px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-foreground">{point.label}</p>
      {currency ? (
        <p className="mt-0.5 tabular-nums text-foreground/70">
          {formatMinorUnits(point.revenueMinor ?? 0, currency, moneyLocale)}
        </p>
      ) : (
        <p className="mt-0.5 tabular-nums text-foreground/70">{point.revenueMinor ?? 0}</p>
      )}
    </div>
  );
}

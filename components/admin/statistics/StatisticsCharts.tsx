"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatMinorUnits } from "@/lib/bookslot/localized";
import type { StatisticsSummaryDto } from "@/lib/bookslot/statisticsApi";
import {
  isStatusPieEmpty,
  isTimeSeriesEmpty,
  statusPieSlices,
  timeSeriesChartPoints,
  weekdayChartPoints,
  type StatisticsChartPoint,
} from "@/lib/bookslot/statisticsPresentation";
import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";

const CHART_HEIGHT = 208;

export function StatisticsCharts({
  summary,
  admin,
  moneyLocale,
}: {
  summary: StatisticsSummaryDto;
  admin: BookslotAdminTranslations;
  moneyLocale: string;
}) {
  const slices = statusPieSlices(summary, admin);
  const pieEmpty = isStatusPieEmpty(slices);
  const weekday = weekdayChartPoints(summary.byWeekday, admin.weekdaysShort);
  const weekdayEmpty = isTimeSeriesEmpty(weekday);
  const series = timeSeriesChartPoints(summary, moneyLocale);
  const seriesEmpty = isTimeSeriesEmpty(series);
  const currency = summary.byDayCurrency;
  const showMixedNote =
    summary.byDayCurrency == null && summary.byDay.some((d) => d.confirmedRevenueMinor > 0);

  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-2">
      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5">
        <h2 className="text-sm font-semibold tracking-tight">{admin.reservationStatuses}</h2>
        {pieEmpty ? (
          <p className="mt-3 text-sm text-foreground/60">{admin.noReservations}</p>
        ) : (
          <div className="mt-3 flex min-w-0 flex-col items-center gap-4 sm:flex-row">
            <div className="h-44 w-full max-w-[220px] shrink-0">
              <ResponsiveContainer width="100%" height={CHART_HEIGHT - 24}>
                <PieChart>
                  <Pie
                    data={slices.filter((slice) => slice.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {slices
                      .filter((slice) => slice.value > 0)
                      .map((slice) => (
                        <Cell key={slice.name} fill={slice.fill} />
                      ))}
                  </Pie>
                  <Tooltip cursor={false} content={<PieChartTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full min-w-0 space-y-2 text-sm">
              {slices.map((slice) => (
                <li key={slice.name} className="flex items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: slice.fill }} />
                    <span className="truncate text-foreground/75">{slice.name}</span>
                  </span>
                  <span className="tabular-nums font-medium">{slice.value}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5">
        <h2 className="text-sm font-semibold tracking-tight">{admin.weekdayChartTitle}</h2>
        {weekdayEmpty ? (
          <p className="mt-3 text-sm text-foreground/60">{admin.noReservations}</p>
        ) : (
          <ConfirmedBarChart data={weekday} countLabel={admin.confirmedCount} />
        )}
      </section>

      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 md:col-span-2">
        <h2 className="text-sm font-semibold tracking-tight">{admin.dailyChartTitle}</h2>
        {showMixedNote ? <p className="mt-1 text-sm text-foreground/60">{admin.mixedCurrencyNote}</p> : null}
        {seriesEmpty ? (
          <p className="mt-3 text-sm text-foreground/60">{admin.noReservations}</p>
        ) : (
          <ConfirmedBarChart
            data={series}
            countLabel={admin.confirmedCount}
            moneyLocale={moneyLocale}
            currency={currency}
          />
        )}
      </section>
    </div>
  );
}

function ConfirmedBarChart({
  data,
  countLabel,
  moneyLocale,
  currency,
}: {
  data: StatisticsChartPoint[];
  countLabel: string;
  moneyLocale?: string;
  currency?: string | null;
}) {
  return (
    <div className="mt-3 h-52 min-w-0 text-foreground/45">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="22%">
          <CartesianGrid
            vertical={false}
            stroke="color-mix(in srgb, var(--foreground) 10%, transparent)"
          />
          <XAxis
            dataKey="label"
            tick={{ fill: "currentColor", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            allowDecimals={false}
            width={28}
            tick={{ fill: "currentColor", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={false}
            content={
              <CountChartTooltip countLabel={countLabel} moneyLocale={moneyLocale} currency={currency} />
            }
          />
          <Bar
            dataKey="count"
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

function CountChartTooltip({
  active,
  payload,
  countLabel,
  moneyLocale,
  currency,
}: {
  active?: boolean;
  payload?: Array<{ payload: StatisticsChartPoint }>;
  countLabel: string;
  moneyLocale?: string;
  currency?: string | null;
}) {
  if (!active || !payload?.[0]) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-strong)] px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-foreground">{point.label}</p>
      <p className="mt-0.5 tabular-nums text-foreground/70">
        {point.count} {countLabel}
      </p>
      {currency && moneyLocale && (point.revenueMinor ?? 0) > 0 ? (
        <p className="tabular-nums text-foreground/70">
          {formatMinorUnits(point.revenueMinor ?? 0, currency, moneyLocale)}
        </p>
      ) : null}
    </div>
  );
}

function PieChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
}) {
  if (!active || !payload?.[0]) return null;
  return (
    <div className="rounded-xl border border-[var(--surface-border)] bg-[var(--surface-strong)] px-3 py-2 text-sm shadow-lg">
      <p className="font-semibold text-foreground">{payload[0].name}</p>
      <p className="mt-0.5 tabular-nums text-foreground/70">{payload[0].value}</p>
    </div>
  );
}

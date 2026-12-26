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
import type { StatisticsSummaryDto } from "@/lib/bookslot/statisticsApi";
import { isStatusPieEmpty, statusPieSlices } from "@/lib/bookslot/statisticsPresentation";
import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";

const FILL_CONFIRMED = "var(--accent)";
const CHART_HEIGHT = 240;

export function StatisticsCharts({
  summary,
  admin,
}: {
  summary: StatisticsSummaryDto;
  admin: BookslotAdminTranslations;
}) {
  const slices = statusPieSlices(summary, admin);
  const pieEmpty = isStatusPieEmpty(slices);
  const showMixedNote =
    summary.byDayCurrency == null && summary.byDay.some((d) => d.confirmedRevenueMinor > 0);
  const weekdayData = admin.weekdaysShort.map((name, index) => ({
    name,
    confirmedCount: summary.byWeekday[index] ?? 0,
  }));

  return (
    <div className="grid min-w-0 gap-4 md:grid-cols-2">
      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5">
        <h2 className="section-title text-base">{admin.reservationStatuses}</h2>
        {pieEmpty ? (
          <p className="text-sm text-foreground/60">{admin.noReservations}</p>
        ) : (
          <div className="h-60">
            <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
              <PieChart>
                <Pie data={slices} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}>
                  {slices.map((slice) => (
                    <Cell key={slice.name} fill={slice.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5">
        <h2 className="section-title text-base">{admin.weekdayChartTitle}</h2>
        <div className="h-60">
          <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
            <BarChart data={weekdayData}>
              <CartesianGrid strokeDasharray="3 3" stroke="color-mix(in srgb, var(--foreground) 12%, transparent)" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="confirmedCount" fill={FILL_CONFIRMED} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="glass-panel min-w-0 rounded-2xl p-4 sm:p-5 md:col-span-2">
        <h2 className="section-title text-base">{admin.dailyChartTitle}</h2>
        {showMixedNote ? <p className="mt-1 text-sm text-foreground/60">{admin.mixedCurrencyNote}</p> : null}
        <div className="h-60">
          <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
            <BarChart data={summary.byDay}>
              <CartesianGrid strokeDasharray="3 3" stroke="color-mix(in srgb, var(--foreground) 12%, transparent)" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="confirmedCount" fill={FILL_CONFIRMED} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

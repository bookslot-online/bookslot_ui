import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";
import type { StatisticsByServiceDto, StatisticsSummaryDto } from "./statisticsApi";
import { eachInclusiveYmd } from "./statisticsPeriod";

export const STATISTICS_HERO_KPI_IDS = [
  "visits",
  "revenue",
  "averageTicket",
  "noShow",
] as const;

export const STATISTICS_SECONDARY_KPI_IDS = [
  "confirmed",
  "pending",
  "cancellation",
  "newPatrons",
  "returningPatrons",
  "bookedMinutes",
] as const;

export type StatisticsHeroKpiId = (typeof STATISTICS_HERO_KPI_IDS)[number];
export type StatisticsSecondaryKpiId = (typeof STATISTICS_SECONDARY_KPI_IDS)[number];

export type StatisticsSelectOption = { value: string; label: string };

const STATUS_PIE_FILLS = {
  confirmed: "var(--accent)",
  pending: "color-mix(in srgb, var(--accent) 45%, var(--surface))",
  cancelled: "color-mix(in srgb, var(--foreground) 28%, var(--surface))",
  noShow: "var(--danger)",
} as const;

export function statusFilterOptions(
  admin: Pick<
    BookslotAdminTranslations,
    "statusAllVisits" | "statusConfirmed" | "statusPending" | "statusCancelled" | "statusNoShow"
  >,
): StatisticsSelectOption[] {
  return [
    { value: "ALL", label: admin.statusAllVisits },
    { value: "CONFIRMED", label: admin.statusConfirmed },
    { value: "PENDING", label: admin.statusPending },
    { value: "CANCELLED", label: admin.statusCancelled },
    { value: "NO_SHOW", label: admin.statusNoShow },
  ];
}

export function serviceFilterOptions(
  rows: StatisticsByServiceDto[],
  allServicesLabel: string,
): StatisticsSelectOption[] {
  const seen = new Set<string>();
  const services: StatisticsSelectOption[] = [];
  for (const row of rows) {
    if (seen.has(row.treatmentId)) continue;
    seen.add(row.treatmentId);
    services.push({ value: row.treatmentId, label: row.title });
  }
  return [{ value: "", label: allServicesLabel }, ...services];
}

export type StatusPieSlice = { name: string; value: number; fill: string };

export function statusPieSlices(
  summary: Pick<StatisticsSummaryDto, "confirmedCount" | "pendingCount" | "cancelledCount" | "noShowCount">,
  admin: Pick<BookslotAdminTranslations, "statusConfirmed" | "statusPending" | "statusCancelled" | "statusNoShow">,
): StatusPieSlice[] {
  return [
    { name: admin.statusConfirmed, value: summary.confirmedCount, fill: STATUS_PIE_FILLS.confirmed },
    { name: admin.statusPending, value: summary.pendingCount, fill: STATUS_PIE_FILLS.pending },
    { name: admin.statusCancelled, value: summary.cancelledCount, fill: STATUS_PIE_FILLS.cancelled },
    { name: admin.statusNoShow, value: summary.noShowCount, fill: STATUS_PIE_FILLS.noShow },
  ];
}

export function isStatusPieEmpty(slices: StatusPieSlice[]): boolean {
  return slices.every((slice) => slice.value === 0);
}

export const STATISTICS_MAX_DAILY_BARS = 45;

export type StatisticsChartPoint = {
  key: string;
  label: string;
  count: number;
  revenueMinor?: number;
};

export function isTimeSeriesEmpty(points: Array<{ count: number }>): boolean {
  return points.length === 0 || points.every((point) => point.count === 0);
}

export function weekdayChartPoints(byWeekday: number[], labels: readonly string[]): StatisticsChartPoint[] {
  return labels.map((label, index) => ({
    key: String(index),
    label,
    count: byWeekday[index] ?? 0,
  }));
}

export function timeSeriesChartPoints(
  summary: Pick<StatisticsSummaryDto, "from" | "to" | "timezone" | "byDay">,
  locale: string,
): StatisticsChartPoint[] {
  if (summary.byDay.length === 0) return [];
  const timeZone = summary.timezone || "UTC";
  const days = eachInclusiveYmd(new Date(summary.from), new Date(summary.to), timeZone);
  if (days.length > 0 && days.length <= STATISTICS_MAX_DAILY_BARS) {
    const byDate = new Map(summary.byDay.map((row) => [row.date, row]));
    const compact = days.length > 14;
    return days.map((date) => {
      const row = byDate.get(date);
      return {
        key: date,
        label: formatChartDayLabel(date, locale, compact),
        count: row?.confirmedCount ?? 0,
        revenueMinor: row?.confirmedRevenueMinor ?? 0,
      };
    });
  }
  return monthlyChartPoints(summary, days, locale);
}

function monthlyChartPoints(
  summary: Pick<StatisticsSummaryDto, "byDay">,
  days: string[],
  locale: string,
): StatisticsChartPoint[] {
  const totals = new Map<string, { count: number; revenueMinor: number }>();
  const monthKeys =
    days.length > 0
      ? uniqueMonths(days)
      : [...new Set(summary.byDay.map((row) => row.date.slice(0, 7)))].sort();
  for (const key of monthKeys) {
    totals.set(key, { count: 0, revenueMinor: 0 });
  }
  for (const row of summary.byDay) {
    const key = row.date.slice(0, 7);
    const current = totals.get(key) ?? { count: 0, revenueMinor: 0 };
    current.count += row.confirmedCount;
    current.revenueMinor += row.confirmedRevenueMinor;
    totals.set(key, current);
  }
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => ({
      key,
      label: formatChartMonthLabel(key, locale),
      count: value.count,
      revenueMinor: value.revenueMinor,
    }));
}

function uniqueMonths(days: string[]): string[] {
  const months: string[] = [];
  for (const day of days) {
    const month = day.slice(0, 7);
    if (months.at(-1) !== month) months.push(month);
  }
  return months;
}

function formatChartDayLabel(ymd: string, locale: string, compact: boolean): string {
  const date = new Date(`${ymd}T00:00:00Z`);
  return date.toLocaleDateString(locale, {
    timeZone: "UTC",
    day: "numeric",
    ...(compact ? {} : { month: "short" }),
  });
}

function formatChartMonthLabel(yearMonth: string, locale: string): string {
  const date = new Date(`${yearMonth}-01T00:00:00Z`);
  return date.toLocaleDateString(locale, { timeZone: "UTC", month: "short" });
}

import type { StatisticsByServiceDto, StatisticsRevenueByCurrencyDto } from "./statisticsApi";
import type { StatisticsPeriodGrain } from "./statisticsPeriod";

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function comparableMinorUnits(
  current: StatisticsRevenueByCurrencyDto[],
  previous: StatisticsRevenueByCurrencyDto[],
  pick: (row: StatisticsRevenueByCurrencyDto) => number,
): { current: number; previous: number; currency: string } | null {
  if (current.length > 1) return null;
  const row = current[0];
  if (row) {
    const prior = previous.find((item) => item.currency === row.currency);
    if (!prior || pick(prior) === 0) return null;
    return { current: pick(row), previous: pick(prior), currency: row.currency };
  }
  if (previous.length !== 1) return null;
  const prior = previous[0];
  if (!prior || pick(prior) === 0) return null;
  return { current: 0, previous: pick(prior), currency: prior.currency };
}

export function peakWeekdayIndex(byWeekday: number[]): number | null {
  let peak = -1;
  let max = 0;
  for (let index = 0; index < byWeekday.length; index += 1) {
    const value = byWeekday[index] ?? 0;
    if (value > max) {
      max = value;
      peak = index;
    }
  }
  return peak < 0 ? null : peak;
}

export function serviceRevenueShares(
  rows: StatisticsByServiceDto[],
): Array<StatisticsByServiceDto & { sharePercent: number }> {
  const total = rows.reduce((sum, row) => sum + row.confirmedRevenueMinor, 0);
  return rows.map((row) => ({
    ...row,
    sharePercent: total === 0 ? 0 : Math.round((row.confirmedRevenueMinor / total) * 100),
  }));
}

export function countOfTotalDetail(count: number, total: number, template: string): string | null {
  if (total === 0) return null;
  return fillTemplate(template, { count: String(count), total: String(total) });
}

export function fillTemplate(template: string, vars: Record<string, string>): string {
  return Object.entries(vars).reduce(
    (text, [key, value]) => text.replaceAll(`{${key}}`, value),
    template,
  );
}

export function formatDeltaPercent(percent: number, unchanged: string): string {
  if (percent === 0) return unchanged;
  if (percent > 0) return `+${percent}%`;
  return `${percent}%`;
}

export function formatDeltaChipPercent(percent: number): string {
  return `${Math.abs(percent)}%`;
}

export function comparisonPeriodLabel(
  grain: StatisticsPeriodGrain,
  labels: {
    lastMonth: string;
    lastQuarter: string;
    lastYear: string;
    deltaPreviousPeriod: string;
  },
): string {
  if (grain === "quarter") return labels.lastQuarter;
  if (grain === "year") return labels.lastYear;
  if (grain === "custom") return labels.deltaPreviousPeriod;
  return labels.lastMonth;
}

export function deltaTone(percent: number | null): "up" | "down" | "flat" | null {
  if (percent == null) return null;
  if (percent > 0) return "up";
  if (percent < 0) return "down";
  return "flat";
}

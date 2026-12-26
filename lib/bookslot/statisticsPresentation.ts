import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";
import type { StatisticsByServiceDto, StatisticsSummaryDto } from "./statisticsApi";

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

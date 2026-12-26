import { fetchJSON } from "@/lib/api";
import { apiUrl } from "@/lib/apiBase";

export type StatisticsStatusFilter = "ALL" | "CONFIRMED" | "PENDING" | "CANCELLED" | "NO_SHOW";

export type StatisticsRevenueByCurrencyDto = {
  currency: string;
  confirmedRevenueMinor: number;
  confirmedCount: number;
  averageTicketMinor: number;
};

export type StatisticsByServiceDto = {
  treatmentId: string;
  title: string;
  confirmedCount: number;
  confirmedRevenueMinor: number;
  currency: string;
};

export type StatisticsByDayDto = {
  date: string;
  confirmedCount: number;
  confirmedRevenueMinor: number;
};

export type StatisticsSummaryDto = {
  from: string;
  to: string;
  timezone: string;
  visitCount: number;
  pendingCount: number;
  confirmedCount: number;
  cancelledCount: number;
  noShowCount: number;
  noShowPercent: number;
  cancellationPercent: number;
  revenueByCurrency: StatisticsRevenueByCurrencyDto[];
  bookedMinutesConfirmed: number;
  newPatronCount: number;
  returningPatronCount: number;
  byService: StatisticsByServiceDto[];
  byWeekday: number[];
  byDay: StatisticsByDayDto[];
  byDayCurrency: string | null;
};

export type StatisticsExportRowDto = {
  id: string;
  startsAt: string;
  localDate: string;
  localTime: string;
  status: string;
  guestGivenName: string;
  guestFamilyName: string;
  guestPhone: string;
  treatmentTitle: string;
  treatmentId: string;
  durationMinutes: number;
  priceMinorUnits: number;
  currency: string;
};

export type OverlayKpis = {
  visitCount: number;
  pendingCount: number;
  confirmedCount: number;
  cancelledCount: number;
  noShowCount: number;
  noShowPercent: number;
  cancellationPercent: number;
  newPatronCount: number;
  returningPatronCount: number;
  bookedMinutesConfirmed: number;
  revenueByCurrency: StatisticsSummaryDto["revenueByCurrency"];
};

const EMPTY_REVENUE: StatisticsSummaryDto["revenueByCurrency"] = [];

export async function fetchStatisticsSummary(
  workspaceId: string,
  fromIso: string,
  toIso: string,
): Promise<StatisticsSummaryDto> {
  const u = apiUrl("/api/v1/bookslot/admin/statistics");
  u.searchParams.set("workspaceId", workspaceId);
  u.searchParams.set("from", fromIso);
  u.searchParams.set("to", toIso);
  return fetchJSON<StatisticsSummaryDto>(u.toString());
}

export async function fetchStatisticsExport(
  workspaceId: string,
  fromIso: string,
  toIso: string,
  status?: StatisticsStatusFilter,
): Promise<StatisticsExportRowDto[]> {
  const u = apiUrl("/api/v1/bookslot/admin/statistics/export");
  u.searchParams.set("workspaceId", workspaceId);
  u.searchParams.set("from", fromIso);
  u.searchParams.set("to", toIso);
  if (status && status !== "ALL") {
    u.searchParams.set("status", status);
  }
  return fetchJSON<StatisticsExportRowDto[]>(u.toString());
}

export function overlayKpis(
  summary: StatisticsSummaryDto,
  status: StatisticsStatusFilter,
): OverlayKpis {
  if (status === "ALL") {
    return overlayFromSummary(summary);
  }
  if (status === "CONFIRMED") {
    return {
      ...overlayFromSummary(summary),
      visitCount: summary.confirmedCount,
      pendingCount: 0,
      cancelledCount: 0,
      noShowCount: 0,
    };
  }
  if (status === "PENDING") {
    return zeroedOverlay({
      visitCount: summary.pendingCount,
      pendingCount: summary.pendingCount,
    });
  }
  if (status === "CANCELLED") {
    return zeroedOverlay({
      visitCount: summary.cancelledCount,
      cancelledCount: summary.cancelledCount,
      cancellationPercent: summary.cancelledCount > 0 ? 100 : 0,
    });
  }
  return zeroedOverlay({
    visitCount: summary.noShowCount,
    noShowCount: summary.noShowCount,
    noShowPercent: summary.noShowCount > 0 ? 100 : 0,
  });
}

function overlayFromSummary(summary: StatisticsSummaryDto): OverlayKpis {
  return {
    visitCount: summary.visitCount,
    pendingCount: summary.pendingCount,
    confirmedCount: summary.confirmedCount,
    cancelledCount: summary.cancelledCount,
    noShowCount: summary.noShowCount,
    noShowPercent: summary.noShowPercent,
    cancellationPercent: summary.cancellationPercent,
    newPatronCount: summary.newPatronCount,
    returningPatronCount: summary.returningPatronCount,
    bookedMinutesConfirmed: summary.bookedMinutesConfirmed,
    revenueByCurrency: summary.revenueByCurrency,
  };
}

function zeroedOverlay(overrides: Partial<OverlayKpis>): OverlayKpis {
  return {
    visitCount: 0,
    pendingCount: 0,
    confirmedCount: 0,
    cancelledCount: 0,
    noShowCount: 0,
    noShowPercent: 0,
    cancellationPercent: 0,
    newPatronCount: 0,
    returningPatronCount: 0,
    bookedMinutesConfirmed: 0,
    revenueByCurrency: EMPTY_REVENUE,
    ...overrides,
  };
}

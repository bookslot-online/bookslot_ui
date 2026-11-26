import type { ReservationPublicDto } from "./types";

export type ReservationStats = {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  noShow: number;
  noShowPercent: number;
  revenueMinorConfirmed: number;
};

export function summarizeReservations(rows: ReservationPublicDto[]): ReservationStats {
  let pending = 0;
  let confirmed = 0;
  let cancelled = 0;
  let noShow = 0;
  let revenueMinorConfirmed = 0;

  for (const r of rows) {
    switch (r.status) {
      case "PENDING":
        pending += 1;
        break;
      case "CONFIRMED":
        confirmed += 1;
        revenueMinorConfirmed += r.treatmentSnapshot?.priceMinorUnits ?? 0;
        break;
      case "CANCELLED":
        cancelled += 1;
        break;
      case "NO_SHOW":
        noShow += 1;
        break;
      default:
        break;
    }
  }

  const total = rows.length;
  const denom = confirmed + noShow;
  const noShowPercent = denom === 0 ? 0 : Math.round((noShow / denom) * 100);

  return {
    total,
    pending,
    confirmed,
    cancelled,
    noShow,
    noShowPercent,
    revenueMinorConfirmed,
  };
}

export function statusChartData(
  stats: ReservationStats,
  labels: { confirmed: string; pending: string; cancelled: string; noShow: string },
): { name: string; value: number }[] {
  return [
    { name: labels.confirmed, value: stats.confirmed },
    { name: labels.pending, value: stats.pending },
    { name: labels.cancelled, value: stats.cancelled },
    { name: labels.noShow, value: stats.noShow },
  ].filter((d) => d.value > 0);
}
"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { StatisticsCharts } from "@/components/admin/statistics/StatisticsCharts";
import { StatisticsFilterBar } from "@/components/admin/statistics/StatisticsFilterBar";
import {
  StatisticsKpiBoard,
  type StatisticsKpiTile,
} from "@/components/admin/statistics/StatisticsKpiBoard";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { useAdminStatistics } from "@/lib/bookslot/hooks/useAdminStatistics";
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { formatMinorUnits } from "@/lib/bookslot/localized";
import {
  comparableMinorUnits,
  comparisonPeriodLabel,
  countOfTotalDetail,
  deltaTone,
  formatDeltaChipPercent,
  percentChange,
  serviceRevenueShares,
} from "@/lib/bookslot/statisticsComparison";
import {
  fetchStatisticsExport,
  type StatisticsByServiceDto,
  type StatisticsRevenueByCurrencyDto,
  type StatisticsSummaryDto,
} from "@/lib/bookslot/statisticsApi";
import { triggerCsvDownload, visitLedgerCsv } from "@/lib/bookslot/statisticsCsv";
import {
  formatStatisticsRangeLabel,
  isStatisticsRangeLegal,
  previousStatisticsRange,
  resolveStatisticsGrain,
  resolveStatisticsPeriod,
  type StatisticsPeriodGrain,
} from "@/lib/bookslot/statisticsPeriod";
import {
  STATISTICS_HERO_KPI_IDS,
  STATISTICS_HOLE_KPI_IDS,
  type StatisticsHeroKpiId,
  type StatisticsHoleKpiId,
} from "@/lib/bookslot/statisticsPresentation";
import { adminNav } from "@/lib/i18n/adminNav";
import { intlLocale, type BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

export function AdminStatistics() {
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const title =
    adminNav(locale).find((item) => item.href === "/admin/statistics")?.label ?? t.admin.analyticsTitle;
  const moneyLocale = intlLocale(locale);
  const { data: workspace } = useAdminWorkspace(workspaceId);
  const timeZone = workspace?.ianaTimeZone || "UTC";

  const [grain, setGrain] = useState<StatisticsPeriodGrain>("month");
  const [offset, setOffset] = useState(0);
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    const month = resolveStatisticsPeriod("this_month", timeZone, new Date());
    setCustomFrom((prev) => prev || month.fromDate);
    setCustomTo((prev) => prev || month.toDate);
  }, [timeZone]);

  const range = useMemo(
    () =>
      resolveStatisticsGrain(grain, offset, timeZone, new Date(), {
        fromDate: customFrom,
        toDate: customTo,
      }),
    [grain, offset, timeZone, customFrom, customTo],
  );
  const previousRange = useMemo(
    () =>
      previousStatisticsRange(grain, offset, timeZone, new Date(), range, {
        fromDate: customFrom,
        toDate: customTo,
      }),
    [grain, offset, timeZone, customFrom, customTo, range],
  );
  const currentPeriodLabel =
    grain === "quarter" ? t.admin.thisQuarter : grain === "year" ? t.admin.thisYear : t.admin.thisMonth;
  const rangeLabel =
    grain === "custom" ? "" : formatStatisticsRangeLabel(grain, range, moneyLocale);

  function onGrain(next: StatisticsPeriodGrain) {
    setGrain(next);
    setOffset(0);
    setServiceId("");
  }

  const rangeLegal = isStatisticsRangeLegal(range.from, range.to);
  const previousLegal = isStatisticsRangeLegal(previousRange.from, previousRange.to);
  const fromIso = rangeLegal ? range.from.toISOString() : "";
  const toIso = rangeLegal ? range.to.toISOString() : "";
  const previousFromIso = previousLegal ? previousRange.from.toISOString() : "";
  const previousToIso = previousLegal ? previousRange.to.toISOString() : "";

  const query = useAdminStatistics(workspaceId, fromIso, toIso);
  const previousQuery = useAdminStatistics(workspaceId, previousFromIso, previousToIso);
  const summary = query.data;
  const previous = previousQuery.data;

  const fetchError = mapStatisticsError(query.error, t.admin.illegalRange, t.admin.statisticsError);
  const rangeError = rangeLegal ? null : t.admin.illegalRange;
  const errorMessage = rangeError ?? fetchError;

  const loading = Boolean(workspaceId) && query.isLoading;
  const empty = Boolean(summary) && summary?.confirmedCount === 0 && !loading && !errorMessage;
  const ready = Boolean(summary) && !loading && !errorMessage;
  const tableRows = serviceTableRows(summary?.byService ?? [], serviceId);

  async function onExportVisits() {
    if (!workspaceId || !fromIso || !toIso) return;
    setExporting(true);
    setExportError(null);
    try {
      const rows = await fetchStatisticsExport(workspaceId, fromIso, toIso);
      triggerCsvDownload(`bookslot-visits-${range.fromDate}-${range.toDate}.csv`, visitLedgerCsv(rows));
    } catch (error) {
      if (!isAuthRedirectError(error)) {
        setExportError(t.admin.statisticsError);
      }
    } finally {
      setExporting(false);
    }
  }

  const hero = summary
    ? heroKpiTiles(
        summary,
        previousQuery.isSuccess ? previous : undefined,
        t.admin,
        moneyLocale,
        comparisonPeriodLabel(grain, t.admin),
      )
    : [];
  const holes = summary ? holeKpiTiles(summary, t.admin) : [];

  return (
    <div className="admin-statistics mx-auto min-w-0 max-w-5xl space-y-4">
      <StatisticsFilterBar
        title={title}
        grain={grain}
        onGrain={onGrain}
        offset={offset}
        onOffset={setOffset}
        isCurrentPeriod={grain !== "custom" && offset === 0}
        currentPeriodLabel={currentPeriodLabel}
        rangeLabel={rangeLabel}
        customFrom={customFrom}
        customTo={customTo}
        onCustomFrom={setCustomFrom}
        onCustomTo={setCustomTo}
        admin={t.admin}
        exporting={exporting}
        canExport={!loading && rangeLegal}
        onExport={onExportVisits}
      />

      {loading ? <p className="text-sm text-foreground/60">{t.common.loading}</p> : null}
      {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
      {exportError ? <p className="text-sm text-red-600">{exportError}</p> : null}
      {empty ? <p className="text-sm text-foreground/60">{t.admin.emptyStatisticsPeriod}</p> : null}

      {summary && ready ? <StatisticsKpiBoard hero={hero} holes={holes} /> : null}

      {summary && ready ? (
        <StatisticsCharts summary={summary} admin={t.admin} moneyLocale={moneyLocale} />
      ) : null}

      {summary && ready ? (
        <ServicesTable
          rows={tableRows}
          selectedId={serviceId}
          onSelect={setServiceId}
          moneyLocale={moneyLocale}
          admin={t.admin}
        />
      ) : null}
    </div>
  );
}

function ServicesTable({
  rows,
  selectedId,
  onSelect,
  moneyLocale,
  admin,
}: {
  rows: Array<StatisticsByServiceDto & { sharePercent: number }>;
  selectedId: string;
  onSelect: (id: string) => void;
  moneyLocale: string;
  admin: BookslotAdminTranslations;
}) {
  return (
    <section className="glass-panel min-w-0 overflow-x-auto rounded-2xl p-4 sm:p-5">
      <h2 className="section-title text-base">{admin.byServiceTitle}</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-foreground/60">{admin.emptyStatisticsPeriod}</p>
      ) : (
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="text-left text-foreground/60">
              <th className="pb-2 pr-4 font-medium">{admin.byServiceTitle}</th>
              <th className="pb-2 pr-4 font-medium">{admin.confirmedCount}</th>
              <th className="pb-2 pr-4 font-medium">{admin.revenueConfirmed}</th>
              <th className="pb-2 font-medium">{admin.serviceShare}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const selected = selectedId === row.treatmentId;
              return (
                <tr
                  key={`${row.treatmentId}-${row.currency}`}
                  className={`cursor-pointer border-t border-[var(--surface-border)] ${
                    selected ? "bg-[color-mix(in_srgb,var(--accent)_10%,transparent)]" : ""
                  }`}
                  onClick={() => onSelect(selected ? "" : row.treatmentId)}
                >
                  <td className="py-2 pr-4">{row.title}</td>
                  <td className="py-2 pr-4 tabular-nums">{row.confirmedCount}</td>
                  <td className="py-2 pr-4 tabular-nums">
                    {formatMinorUnits(row.confirmedRevenueMinor, row.currency, moneyLocale)}
                  </td>
                  <td className="py-2 tabular-nums">{row.sharePercent}%</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

function heroKpiTiles(
  summary: StatisticsSummaryDto,
  previous: StatisticsSummaryDto | undefined,
  admin: BookslotAdminTranslations,
  moneyLocale: string,
  periodLabel: string,
): StatisticsKpiTile[] {
  const labels: Record<StatisticsHeroKpiId, string> = {
    revenue: admin.revenueConfirmed,
    visits: admin.visitsKpi,
    averageTicket: admin.averageTicket,
    returningPatrons: admin.returningPatrons,
  };
  const values: Record<StatisticsHeroKpiId, string> = {
    revenue: formatMoneyRows(summary.revenueByCurrency, (row) => row.confirmedRevenueMinor, moneyLocale),
    visits: String(summary.visitCount),
    averageTicket: formatMoneyRows(summary.revenueByCurrency, (row) => row.averageTicketMinor, moneyLocale),
    returningPatrons: String(summary.returningPatronCount),
  };
  const previousRows = previous?.revenueByCurrency ?? [];
  const revenueCmp = comparableMinorUnits(
    summary.revenueByCurrency,
    previousRows,
    (row) => row.confirmedRevenueMinor,
  );
  const ticketCmp = comparableMinorUnits(
    summary.revenueByCurrency,
    previousRows,
    (row) => row.averageTicketMinor,
  );
  const percents: Record<StatisticsHeroKpiId, number | null> = {
    revenue: revenueCmp ? percentChange(revenueCmp.current, revenueCmp.previous) : null,
    visits: previous ? percentChange(summary.visitCount, previous.visitCount) : null,
    averageTicket: ticketCmp ? percentChange(ticketCmp.current, ticketCmp.previous) : null,
    returningPatrons: previous
      ? percentChange(summary.returningPatronCount, previous.returningPatronCount)
      : null,
  };
  return STATISTICS_HERO_KPI_IDS.map((id) => {
    const percent = percents[id];
    return {
      id,
      label: labels[id],
      value: values[id],
      delta: percent == null ? null : formatDeltaChipPercent(percent),
      periodLabel: percent == null ? null : periodLabel,
      tone: deltaTone(percent),
    };
  });
}

function holeKpiTiles(summary: StatisticsSummaryDto, admin: BookslotAdminTranslations): StatisticsKpiTile[] {
  const labels: Record<StatisticsHoleKpiId, string> = {
    noShow: admin.noShowsKpi,
    cancellation: admin.cancellationsKpi,
    pending: admin.statusPending,
  };
  const values: Record<StatisticsHoleKpiId, string> = {
    noShow: `${summary.noShowPercent}%`,
    cancellation: `${summary.cancellationPercent}%`,
    pending: String(summary.pendingCount),
  };
  const details: Record<StatisticsHoleKpiId, string | null> = {
    noShow: countOfTotalDetail(
      summary.noShowCount,
      summary.confirmedCount + summary.noShowCount,
      admin.noShowsDetail,
    ),
    cancellation: countOfTotalDetail(
      summary.cancelledCount,
      summary.confirmedCount + summary.cancelledCount + summary.noShowCount,
      admin.noShowsDetail,
    ),
    pending: summary.pendingCount > 0 ? admin.pendingDetail : admin.pendingDetailNone,
  };
  return STATISTICS_HOLE_KPI_IDS.map((id) => ({
    id,
    label: labels[id],
    value: values[id],
    detail: details[id],
  }));
}

function serviceTableRows(
  rows: StatisticsByServiceDto[],
  serviceId: string,
): Array<StatisticsByServiceDto & { sharePercent: number }> {
  const ranked = serviceRevenueShares(rows);
  if (!serviceId) return ranked;
  return ranked.filter((row) => row.treatmentId === serviceId);
}

function formatMoneyRows(
  rows: StatisticsRevenueByCurrencyDto[],
  pick: (row: StatisticsRevenueByCurrencyDto) => number,
  locale: string,
): string {
  if (rows.length === 0) return formatMinorUnits(0, undefined, locale);
  return rows.map((row) => formatMinorUnits(pick(row), row.currency, locale)).join(" · ");
}

function mapStatisticsError(
  error: unknown,
  illegalRange: string,
  statisticsError: string,
): string | null {
  if (!error) return null;
  if (isAuthRedirectError(error)) return null;
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes("illegal_range")) return illegalRange;
  return statisticsError;
}

"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { StatisticsCharts } from "@/components/admin/statistics/StatisticsCharts";
import { StatisticsFilterBar } from "@/components/admin/statistics/StatisticsFilterBar";
import { StatisticsTaxPanel } from "@/components/admin/statistics/StatisticsTaxPanel";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { loadWorkspacePrefs, saveWorkspacePrefs } from "@/lib/admin/workspacePrefs";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { useAdminStatistics } from "@/lib/bookslot/hooks/useAdminStatistics";
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { formatMinorUnits } from "@/lib/bookslot/localized";
import {
  fetchStatisticsExport,
  overlayKpis,
  type StatisticsByServiceDto,
  type StatisticsRevenueByCurrencyDto,
  type StatisticsStatusFilter,
} from "@/lib/bookslot/statisticsApi";
import {
  clampTaxPercent,
  taxSummaryCsv,
  triggerCsvDownload,
  visitLedgerCsv,
} from "@/lib/bookslot/statisticsCsv";
import {
  isStatisticsRangeLegal,
  resolveStatisticsPeriod,
  type StatisticsPeriodPreset,
} from "@/lib/bookslot/statisticsPeriod";
import { adminNav } from "@/lib/i18n/adminNav";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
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

  const [preset, setPreset] = useState<StatisticsPeriodPreset>("this_month");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [status, setStatus] = useState<StatisticsStatusFilter>("ALL");
  const [serviceId, setServiceId] = useState("");
  const [taxDraft, setTaxDraft] = useState("0");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  useEffect(() => {
    const month = resolveStatisticsPeriod("this_month", timeZone, new Date());
    setCustomFrom((prev) => prev || month.fromDate);
    setCustomTo((prev) => prev || month.toDate);
  }, [timeZone]);

  useEffect(() => {
    if (!workspaceId) return;
    setTaxDraft(String(loadWorkspacePrefs(workspaceId).taxPercent ?? 0));
  }, [workspaceId]);

  const range = useMemo(
    () =>
      resolveStatisticsPeriod(preset, timeZone, new Date(), {
        fromDate: customFrom,
        toDate: customTo,
      }),
    [preset, timeZone, customFrom, customTo],
  );
  const rangeLegal = isStatisticsRangeLegal(range.from, range.to);
  const fromIso = rangeLegal ? range.from.toISOString() : "";
  const toIso = rangeLegal ? range.to.toISOString() : "";

  const query = useAdminStatistics(workspaceId, fromIso, toIso);
  const summary = query.data;
  const kpis = summary ? overlayKpis(summary, status) : null;

  const fetchError = mapStatisticsError(query.error, t.admin.illegalRange, t.admin.statisticsError);
  const rangeError = rangeLegal ? null : t.admin.illegalRange;
  const errorMessage = rangeError ?? fetchError;

  const empty =
    Boolean(summary) && status === "ALL" && summary?.visitCount === 0 && !query.isLoading && !errorMessage;

  function persistTaxPercent() {
    if (!workspaceId) return;
    const clamped = clampTaxPercent(taxDraft);
    setTaxDraft(String(clamped));
    saveWorkspacePrefs(workspaceId, { ...loadWorkspacePrefs(workspaceId), taxPercent: clamped });
  }

  const taxPercent = clampTaxPercent(taxDraft);
  const hasConfirmedRevenue = Boolean(
    summary?.revenueByCurrency.some((row) => row.confirmedRevenueMinor > 0),
  );
  const tableRows = serviceTableRows(summary?.byService ?? [], serviceId);
  const showChartsAndTable = Boolean(summary && summary.visitCount > 0 && !query.isLoading && !errorMessage);

  async function onExportVisits() {
    if (!workspaceId || !fromIso || !toIso) return;
    setExporting(true);
    setExportError(null);
    try {
      const rows = await fetchStatisticsExport(workspaceId, fromIso, toIso, status);
      const sliced = serviceId ? rows.filter((row) => row.treatmentId === serviceId) : rows;
      triggerCsvDownload(`bookslot-visits-${range.fromDate}-${range.toDate}.csv`, visitLedgerCsv(sliced));
    } catch (error) {
      if (!isAuthRedirectError(error)) {
        setExportError(t.admin.statisticsError);
      }
    } finally {
      setExporting(false);
    }
  }

  function onExportTax() {
    if (!summary) return;
    triggerCsvDownload(
      `bookslot-tax-${range.fromDate}-${range.toDate}.csv`,
      taxSummaryCsv({
        fromDate: range.fromDate,
        toDate: range.toDate,
        taxPercent,
        revenueByCurrency: summary.revenueByCurrency,
      }),
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <h1 className="section-title hidden md:block">{title}</h1>

      <StatisticsFilterBar
        preset={preset}
        onPreset={setPreset}
        customFrom={customFrom}
        customTo={customTo}
        onCustomFrom={setCustomFrom}
        onCustomTo={setCustomTo}
        status={status}
        onStatus={setStatus}
        serviceId={serviceId}
        onServiceId={setServiceId}
        serviceRows={summary?.byService ?? []}
        admin={t.admin}
      />

      {query.isLoading ? <p className="text-sm text-foreground/60">{t.common.loading}</p> : null}
      {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
      {exportError ? <p className="text-sm text-red-600">{exportError}</p> : null}
      {empty ? <p className="text-sm text-foreground/60">{t.admin.noReservations}</p> : null}

      {kpis && !query.isLoading && !errorMessage ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <KpiCard label={t.admin.visitsKpi} value={String(kpis.visitCount)} />
          <KpiCard label={t.admin.confirmedCount} value={String(kpis.confirmedCount)} />
          <KpiCard label={t.admin.statusPending} value={String(kpis.pendingCount)} />
          <KpiCard
            label={t.admin.revenueConfirmed}
            value={formatMoneyRows(kpis.revenueByCurrency, (row) => row.confirmedRevenueMinor, moneyLocale)}
          />
          <KpiCard
            label={t.admin.averageTicket}
            value={formatMoneyRows(kpis.revenueByCurrency, (row) => row.averageTicketMinor, moneyLocale)}
          />
          <KpiCard label={t.admin.noShowPct} value={`${kpis.noShowPercent}%`} />
          <KpiCard label={t.admin.cancellationPct} value={`${kpis.cancellationPercent}%`} />
          <KpiCard label={t.admin.newPatrons} value={String(kpis.newPatronCount)} />
          <KpiCard label={t.admin.returningPatrons} value={String(kpis.returningPatronCount)} />
          <KpiCard label={t.admin.bookedMinutes} value={String(kpis.bookedMinutesConfirmed)} />
        </div>
      ) : null}

      {summary && !query.isLoading && !errorMessage ? (
        <StatisticsTaxPanel
          taxDraft={taxDraft}
          onTaxDraft={setTaxDraft}
          onTaxBlur={persistTaxPercent}
          revenueByCurrency={summary.revenueByCurrency}
          moneyLocale={moneyLocale}
          admin={t.admin}
          exporting={exporting}
          canExportVisits={!query.isLoading && Boolean(kpis?.visitCount)}
          canExportTax={hasConfirmedRevenue}
          onExportVisits={onExportVisits}
          onExportTax={onExportTax}
        />
      ) : null}

      {showChartsAndTable && summary ? <StatisticsCharts summary={summary} admin={t.admin} /> : null}

      {showChartsAndTable ? (
        <section className="glass-panel rounded-2xl overflow-x-auto p-5">
          <h2 className="section-title text-base">{t.admin.byServiceTitle}</h2>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left text-foreground/60">
                <th className="pb-2 pr-4 font-medium">{t.admin.byServiceTitle}</th>
                <th className="pb-2 pr-4 font-medium">{t.admin.confirmedCount}</th>
                <th className="pb-2 font-medium">{t.admin.revenueConfirmed}</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row) => (
                <tr key={`${row.treatmentId}-${row.currency}`} className="border-t border-[var(--surface-border)]">
                  <td className="py-2 pr-4">{row.title}</td>
                  <td className="py-2 pr-4 tabular-nums">{row.confirmedCount}</td>
                  <td className="py-2 tabular-nums">
                    {formatMinorUnits(row.confirmedRevenueMinor, row.currency, moneyLocale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
    </div>
  );
}

function serviceTableRows(rows: StatisticsByServiceDto[], serviceId: string): StatisticsByServiceDto[] {
  if (!serviceId) return rows;
  return rows.filter((row) => row.treatmentId === serviceId);
}

function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="glass-panel rounded-2xl p-5">
      <p className="text-sm text-foreground/60">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums">{value}</p>
    </div>
  );
}

function formatMoneyRows(
  rows: StatisticsRevenueByCurrencyDto[],
  pick: (row: StatisticsRevenueByCurrencyDto) => number,
  locale: string,
): string {
  if (rows.length === 0) return "0";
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

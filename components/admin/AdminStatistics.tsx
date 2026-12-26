"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { loadWorkspacePrefs, saveWorkspacePrefs } from "@/lib/admin/workspacePrefs";
import { isAuthRedirectError } from "@/lib/api";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { useAdminStatistics } from "@/lib/bookslot/hooks/useAdminStatistics";
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { formatMinorUnits } from "@/lib/bookslot/localized";
import {
  overlayKpis,
  type StatisticsRevenueByCurrencyDto,
  type StatisticsStatusFilter,
} from "@/lib/bookslot/statisticsApi";
import { clampTaxPercent, estimatedTaxMinor } from "@/lib/bookslot/statisticsCsv";
import {
  isStatisticsRangeLegal,
  resolveStatisticsPeriod,
  type StatisticsPeriodPreset,
} from "@/lib/bookslot/statisticsPeriod";
import { adminNav } from "@/lib/i18n/adminNav";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const PERIOD_PRESETS: { id: StatisticsPeriodPreset; labelKey: keyof ReturnType<typeof useBookslotTranslation>["admin"] }[] =
  [
    { id: "this_month", labelKey: "thisMonth" },
    { id: "last_month", labelKey: "lastMonth" },
    { id: "this_quarter", labelKey: "thisQuarter" },
    { id: "last_quarter", labelKey: "lastQuarter" },
    { id: "this_year", labelKey: "thisYear" },
    { id: "last_year", labelKey: "lastYear" },
    { id: "custom", labelKey: "customPeriod" },
  ];

const STATUS_OPTIONS: StatisticsStatusFilter[] = ["ALL", "CONFIRMED", "PENDING", "CANCELLED", "NO_SHOW"];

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

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <h1 className="section-title hidden md:block">{title}</h1>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="control-pill">
          {PERIOD_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              data-active={preset === item.id ? "true" : "false"}
              className="focus-ring"
              onClick={() => setPreset(item.id)}
            >
              {t.admin[item.labelKey]}
            </button>
          ))}
        </div>
        {preset === "custom" ? (
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-sm text-foreground/70">
              {t.admin.periodFrom}
              <input
                type="date"
                className="field-control mt-1"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
              />
            </label>
            <label className="text-sm text-foreground/70">
              {t.admin.periodTo}
              <input
                type="date"
                className="field-control mt-1"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
              />
            </label>
          </div>
        ) : null}
        <label className="text-sm text-foreground/70">
          {t.admin.status}
          <select
            className="field-control mt-1"
            value={status}
            onChange={(e) => setStatus(e.target.value as StatisticsStatusFilter)}
          >
            {STATUS_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {statusLabel(value, t.admin)}
              </option>
            ))}
          </select>
        </label>
        {summary?.byService.length ? (
          <label className="text-sm text-foreground/70">
            {t.admin.byServiceTitle}
            <select
              className="field-control mt-1"
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              <option value="">{t.admin.allServices}</option>
              {summary.byService.map((row) => (
                <option key={`${row.treatmentId}-${row.currency}`} value={row.treatmentId}>
                  {row.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      {query.isLoading ? <p className="text-sm text-foreground/60">{t.common.loading}</p> : null}
      {errorMessage ? <p className="text-sm text-red-600">{errorMessage}</p> : null}
      {empty ? <p className="text-sm text-foreground/60">{t.admin.noReservations}</p> : null}

      {kpis && !query.isLoading && !errorMessage ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          <KpiCard label={t.admin.visitsKpi} value={String(kpis.visitCount)} />
          <KpiCard label={t.admin.confirmedCount} value={String(kpis.confirmedCount)} />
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
        </div>
      ) : null}

      {summary && !query.isLoading && !errorMessage ? (
        <section className="glass-panel rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-semibold tracking-tight">{t.admin.taxPeriodTitle}</h2>
          <label className="block text-sm text-foreground/70">
            {t.admin.taxPercentLabel}
            <input
              type="number"
              className="field-control mt-1 max-w-32"
              min={0}
              max={100}
              step={0.1}
              value={taxDraft}
              onChange={(e) => setTaxDraft(e.target.value)}
              onBlur={persistTaxPercent}
            />
          </label>
          <div className="space-y-1 text-sm">
            {summary.revenueByCurrency.length === 0 ? (
              <p>{t.admin.estimatedTaxLabel}: {formatMinorUnits(0, undefined, moneyLocale)}</p>
            ) : (
              summary.revenueByCurrency.map((row) => (
                <p key={row.currency}>
                  {t.admin.estimatedTaxLabel} ({row.currency}):{" "}
                  {formatMinorUnits(estimatedTaxMinor(row.confirmedRevenueMinor, taxPercent), row.currency, moneyLocale)}
                </p>
              ))
            )}
          </div>
          <p className="text-sm text-foreground/60">{t.admin.taxDisclaimer}</p>
        </section>
      ) : null}
    </div>
  );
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

function statusLabel(
  status: StatisticsStatusFilter,
  admin: ReturnType<typeof useBookslotTranslation>["admin"],
): string {
  if (status === "ALL") return admin.statusAllVisits;
  if (status === "CONFIRMED") return admin.statusConfirmed;
  if (status === "PENDING") return admin.statusPending;
  if (status === "CANCELLED") return admin.statusCancelled;
  return admin.statusNoShow;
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

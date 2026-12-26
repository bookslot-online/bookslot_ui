import type { StatisticsExportRowDto } from "./statisticsApi";

export type { StatisticsExportRowDto };

const VISIT_LEDGER_HEADERS = [
  "id",
  "startsAt",
  "localDate",
  "localTime",
  "status",
  "guestGivenName",
  "guestFamilyName",
  "guestPhone",
  "treatmentTitle",
  "treatmentId",
  "durationMinutes",
  "priceMinorUnits",
  "currency",
] as const;

const TAX_SUMMARY_HEADERS = [
  "periodFrom",
  "periodTo",
  "confirmedCount",
  "revenueMinor",
  "currency",
  "taxPercent",
  "estimatedTaxMinor",
] as const;

export function csvEscape(field: string): string {
  if (/[",\r\n]/.test(field)) {
    return `"${field.replaceAll('"', '""')}"`;
  }
  return field;
}

export function toCsv(headers: string[], rows: Array<Array<string | number>>): string {
  return (
    "\uFEFF" +
    [headers, ...rows].map((line) => line.map((v) => csvEscape(String(v))).join(",")).join("\r\n") +
    "\r\n"
  );
}

export function estimatedTaxMinor(revenueMinor: number, taxPercent: number): number {
  return Math.round((revenueMinor * taxPercent) / 100);
}

export function clampTaxPercent(raw: string | number): number {
  const n = typeof raw === "number" ? raw : Number.parseFloat(raw);
  if (!Number.isFinite(n)) return 0;
  const rounded = Math.round(n * 10) / 10;
  if (rounded < 0) return 0;
  if (rounded > 100) return 100;
  return rounded;
}

export function visitLedgerCsv(rows: StatisticsExportRowDto[]): string {
  return toCsv(
    [...VISIT_LEDGER_HEADERS],
    rows.map((row) => [
      row.id,
      row.startsAt,
      row.localDate,
      row.localTime,
      row.status,
      row.guestGivenName,
      row.guestFamilyName,
      row.guestPhone,
      row.treatmentTitle,
      row.treatmentId,
      row.durationMinutes,
      row.priceMinorUnits,
      row.currency,
    ]),
  );
}

export function taxSummaryCsv(input: {
  fromDate: string;
  toDate: string;
  taxPercent: number;
  revenueByCurrency: Array<{
    currency: string;
    confirmedRevenueMinor: number;
    confirmedCount: number;
  }>;
}): string {
  return toCsv(
    [...TAX_SUMMARY_HEADERS],
    input.revenueByCurrency.map((row) => [
      input.fromDate,
      input.toDate,
      row.confirmedCount,
      row.confirmedRevenueMinor,
      row.currency,
      input.taxPercent,
      estimatedTaxMinor(row.confirmedRevenueMinor, input.taxPercent),
    ]),
  );
}

export function triggerCsvDownload(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

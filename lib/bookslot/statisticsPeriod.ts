export type StatisticsPeriodPreset =
  | "this_month"
  | "last_month"
  | "this_quarter"
  | "last_quarter"
  | "this_year"
  | "last_year"
  | "custom";

export type StatisticsPeriodGrain = "month" | "quarter" | "year" | "custom";

export type StatisticsInstantRange = {
  from: Date;
  to: Date;
  fromDate: string;
  toDate: string;
};

const MAX_RANGE_MS = 366 * 24 * 60 * 60 * 1000;

function zonedParts(date: Date, timeZone: string): { y: number; m: number; d: number } {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZone || "UTC",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return { y: Number(parts.year), m: Number(parts.month), d: Number(parts.day) };
}

export function zonedMidnightUtc(timeZone: string, y: number, m: number, d: number): Date {
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return new Date(0);
  }
  const utcGuess = Date.UTC(y, m - 1, d, 0, 0, 0);
  const asIf = zonedParts(new Date(utcGuess), timeZone);
  const wanted = Date.UTC(y, m - 1, d);
  const got = Date.UTC(asIf.y, asIf.m - 1, asIf.d);
  return new Date(utcGuess + (wanted - got));
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatYmd(y: number, m: number, d: number): string {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}

function lastDayOfMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function addMonths(y: number, m: number, delta: number): { y: number; m: number } {
  const idx = y * 12 + (m - 1) + delta;
  return { y: Math.floor(idx / 12), m: (idx % 12) + 1 };
}

function addDays(y: number, m: number, d: number, delta: number): { y: number; m: number; d: number } {
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

function quarterStartMonth(month: number): number {
  return Math.floor((month - 1) / 3) * 3 + 1;
}

const YMD = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseYmd(value: string): { y: number; m: number; d: number } | null {
  const match = YMD.exec(value);
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) return null;
  return { y, m, d };
}

function illegalInstantRange(fromDate: string, toDate: string): StatisticsInstantRange {
  const epoch = new Date(0);
  return { from: epoch, to: epoch, fromDate, toDate };
}

function inclusiveRange(
  timeZone: string,
  fromY: number,
  fromM: number,
  fromD: number,
  toY: number,
  toM: number,
  toD: number,
): StatisticsInstantRange {
  const exclusive = addDays(toY, toM, toD, 1);
  return {
    from: zonedMidnightUtc(timeZone, fromY, fromM, fromD),
    to: zonedMidnightUtc(timeZone, exclusive.y, exclusive.m, exclusive.d),
    fromDate: formatYmd(fromY, fromM, fromD),
    toDate: formatYmd(toY, toM, toD),
  };
}

export function resolveStatisticsPeriod(
  preset: StatisticsPeriodPreset,
  timeZone: string,
  now: Date,
  custom?: { fromDate: string; toDate: string },
): StatisticsInstantRange {
  const { y, m } = zonedParts(now, timeZone);

  if (preset === "custom") {
    const fromDate = custom?.fromDate ?? "";
    const toDate = custom?.toDate ?? "";
    const from = parseYmd(fromDate);
    const to = parseYmd(toDate);
    if (!from || !to) {
      return illegalInstantRange(fromDate, toDate);
    }
    return inclusiveRange(timeZone, from.y, from.m, from.d, to.y, to.m, to.d);
  }

  if (preset === "this_month") {
    return inclusiveRange(timeZone, y, m, 1, y, m, lastDayOfMonth(y, m));
  }

  if (preset === "last_month") {
    const prev = addMonths(y, m, -1);
    return inclusiveRange(
      timeZone,
      prev.y,
      prev.m,
      1,
      prev.y,
      prev.m,
      lastDayOfMonth(prev.y, prev.m),
    );
  }

  if (preset === "this_quarter") {
    const startM = quarterStartMonth(m);
    const end = addMonths(y, startM, 3);
    const last = addDays(end.y, end.m, 1, -1);
    return inclusiveRange(timeZone, y, startM, 1, last.y, last.m, last.d);
  }

  if (preset === "last_quarter") {
    const thisStartM = quarterStartMonth(m);
    const start = addMonths(y, thisStartM, -3);
    const end = addMonths(start.y, start.m, 3);
    const last = addDays(end.y, end.m, 1, -1);
    return inclusiveRange(timeZone, start.y, start.m, 1, last.y, last.m, last.d);
  }

  if (preset === "this_year") {
    return inclusiveRange(timeZone, y, 1, 1, y, 12, 31);
  }

  return inclusiveRange(timeZone, y - 1, 1, 1, y - 1, 12, 31);
}

export function previousStatisticsRange(
  grain: StatisticsPeriodGrain,
  offset: number,
  timeZone: string,
  now: Date,
  current: StatisticsInstantRange,
  custom?: { fromDate: string; toDate: string },
): StatisticsInstantRange {
  if (grain !== "custom") {
    return resolveStatisticsGrain(grain, offset - 1, timeZone, now);
  }
  const durationMs = current.to.getTime() - current.from.getTime();
  if (!(durationMs > 0)) {
    return illegalInstantRange(custom?.fromDate ?? current.fromDate, custom?.toDate ?? current.toDate);
  }
  const from = new Date(current.from.getTime() - durationMs);
  const to = new Date(current.from.getTime());
  const start = zonedParts(from, timeZone);
  const lastInclusive = zonedParts(new Date(to.getTime() - 1), timeZone);
  return {
    from,
    to,
    fromDate: formatYmd(start.y, start.m, start.d),
    toDate: formatYmd(lastInclusive.y, lastInclusive.m, lastInclusive.d),
  };
}

export function resolveStatisticsGrain(
  grain: StatisticsPeriodGrain,
  offset: number,
  timeZone: string,
  now: Date,
  custom?: { fromDate: string; toDate: string },
): StatisticsInstantRange {
  if (grain === "custom") {
    return resolveStatisticsPeriod("custom", timeZone, now, custom);
  }
  const { y, m } = zonedParts(now, timeZone);
  if (grain === "month") {
    const start = addMonths(y, m, offset);
    return inclusiveRange(
      timeZone,
      start.y,
      start.m,
      1,
      start.y,
      start.m,
      lastDayOfMonth(start.y, start.m),
    );
  }
  if (grain === "quarter") {
    const start = addMonths(y, quarterStartMonth(m), offset * 3);
    const end = addMonths(start.y, start.m, 3);
    const last = addDays(end.y, end.m, 1, -1);
    return inclusiveRange(timeZone, start.y, start.m, 1, last.y, last.m, last.d);
  }
  const year = y + offset;
  return inclusiveRange(timeZone, year, 1, 1, year, 12, 31);
}

export function formatStatisticsRangeLabel(
  grain: Exclude<StatisticsPeriodGrain, "custom">,
  range: Pick<StatisticsInstantRange, "fromDate" | "toDate">,
  locale: string,
): string {
  const from = parseYmd(range.fromDate);
  const to = parseYmd(range.toDate);
  if (!from || !to) return "";
  const fromDate = new Date(Date.UTC(from.y, from.m - 1, from.d));
  const toDate = new Date(Date.UTC(to.y, to.m - 1, to.d));
  if (grain === "year") return String(from.y);
  if (grain === "month") {
    return fromDate.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  }
  const startMonth = fromDate.toLocaleDateString(locale, { month: "short", timeZone: "UTC" });
  const endMonth = toDate.toLocaleDateString(locale, { month: "short", year: "numeric", timeZone: "UTC" });
  return `${startMonth} – ${endMonth}`;
}

export function eachInclusiveYmd(from: Date, to: Date, timeZone: string): string[] {
  if (!(to.getTime() > from.getTime())) return [];
  const start = zonedParts(from, timeZone);
  const end = zonedParts(to, timeZone);
  const endKey = formatYmd(end.y, end.m, end.d);
  const days: string[] = [];
  let y = start.y;
  let m = start.m;
  let d = start.d;
  for (let i = 0; i < 370; i += 1) {
    const key = formatYmd(y, m, d);
    if (key === endKey) break;
    days.push(key);
    const next = addDays(y, m, d, 1);
    y = next.y;
    m = next.m;
    d = next.d;
  }
  return days;
}

export function isStatisticsRangeLegal(from: Date, to: Date): boolean {
  const ms = to.getTime() - from.getTime();
  return ms > 0 && ms <= MAX_RANGE_MS;
}

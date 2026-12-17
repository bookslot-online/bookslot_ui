export type CalendarView = "day" | "week" | "month" | "list";

function cloneAtStartOfDay(d: Date): Date {
  const next = new Date(d);
  next.setHours(0, 0, 0, 0);
  return next;
}

export function localDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function instantLocalDayKey(iso: string): string {
  return localDayKey(new Date(iso));
}

export function startOfWeekMonday(base = new Date()): Date {
  const d = cloneAtStartOfDay(base);
  const diff = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diff);
  return d;
}

export function startOfMonth(base = new Date()): Date {
  const d = cloneAtStartOfDay(base);
  d.setDate(1);
  return d;
}

export function addCalendarDays(base: Date, days: number): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + days);
  return d;
}

export function shiftAnchor(view: CalendarView, anchor: Date, direction: -1 | 1): Date {
  if (view === "day") return addCalendarDays(anchor, direction);
  if (view === "week" || view === "list") return addCalendarDays(anchor, direction * 7);
  const next = new Date(anchor);
  next.setMonth(next.getMonth() + direction);
  return next;
}

export function calendarVisibleRange(
  view: CalendarView,
  anchor: Date,
): { from: Date; to: Date; days: Date[] } {
  if (view === "day") {
    const from = cloneAtStartOfDay(anchor);
    const to = addCalendarDays(from, 1);
    return { from, to, days: [from] };
  }
  if (view === "week" || view === "list") {
    const from = startOfWeekMonday(anchor);
    const days = Array.from({ length: 7 }, (_, i) => addCalendarDays(from, i));
    return { from, to: addCalendarDays(from, 7), days };
  }
  const from = startOfMonth(anchor);
  const last = new Date(from.getFullYear(), from.getMonth() + 1, 0);
  const days: Date[] = [];
  for (let d = 1; d <= last.getDate(); d++) {
    days.push(new Date(from.getFullYear(), from.getMonth(), d));
  }
  return { from, to: addCalendarDays(last, 1), days };
}

export function rangeToIso(range: { from: Date; to: Date }): { fromIso: string; toIso: string } {
  return { fromIso: range.from.toISOString(), toIso: range.to.toISOString() };
}

export function isCurrentVisibleRange(view: CalendarView, range: { from: Date }): boolean {
  return localDayKey(range.from) === localDayKey(calendarVisibleRange(view, new Date()).from);
}

export const NARROW_ADMIN_VIEWPORT_PX = 768;

export function defaultCalendarView(viewportWidth: number): CalendarView {
  return viewportWidth < NARROW_ADMIN_VIEWPORT_PX ? "day" : "week";
}

export function formatVisibleRangeLabel(
  view: CalendarView,
  range: { from: Date; to: Date },
  locale: string,
): string {
  const end = addCalendarDays(range.to, -1);
  if (view === "day") {
    return range.from.toLocaleDateString(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  }
  if (view === "month") {
    return range.from.toLocaleDateString(locale, { month: "long", year: "numeric" });
  }
  const sameMonth = range.from.getMonth() === end.getMonth() && range.from.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" })
      .formatToParts(end)
      .map((part) => (part.type === "day" ? `${range.from.getDate()}–${end.getDate()}` : part.value))
      .join("");
  }
  const startFmt = range.from.toLocaleDateString(locale, { day: "numeric", month: "short" });
  const endFmt = end.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  return `${startFmt} – ${endFmt}`;
}

const DAY_START_HOUR = 8;
const PX_PER_MINUTE = 1.2;

export function blockOffsetPx(startsAtIso: string): number {
  const start = new Date(startsAtIso);
  const minutes = start.getHours() * 60 + start.getMinutes() - DAY_START_HOUR * 60;
  return Math.max(0, minutes * PX_PER_MINUTE);
}

export function blockHeightPx(durationMinutes: number | undefined): number {
  const minutes = durationMinutes && durationMinutes > 0 ? durationMinutes : 45;
  return Math.max(28, minutes * PX_PER_MINUTE);
}

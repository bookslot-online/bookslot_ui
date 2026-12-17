/** Inclusive calendar days from today; matches server default (2 weeks). */
export const DEFAULT_BOOKING_LEAD_DAYS = 14;
export const DAYS_PER_BOOKING_LEAD_WEEK = 7;
export const MIN_BOOKING_LEAD_WEEKS = 1;
export const MAX_BOOKING_LEAD_WEEKS = 8;
export const DEFAULT_BOOKING_LEAD_WEEKS = 2;

export function clampBookingLeadWeeks(weeks: number): number {
  if (!Number.isFinite(weeks)) return DEFAULT_BOOKING_LEAD_WEEKS;
  return Math.min(MAX_BOOKING_LEAD_WEEKS, Math.max(MIN_BOOKING_LEAD_WEEKS, Math.round(weeks)));
}

export function daysFromBookingLeadWeeks(weeks: number): number {
  return clampBookingLeadWeeks(weeks) * DAYS_PER_BOOKING_LEAD_WEEK;
}

/** Maps stored day counts (including old presets) onto a whole week. */
export function weeksFromBookingLeadDays(days: number | null | undefined): number {
  if (typeof days !== "number" || !Number.isFinite(days) || days <= 0) {
    return DEFAULT_BOOKING_LEAD_WEEKS;
  }
  return clampBookingLeadWeeks(days / DAYS_PER_BOOKING_LEAD_WEEK);
}

export type BookingLeadWeekUnitCopy = {
  one: string;
  few: string;
  other: string;
};

/** Unit only (тиждень / тижні / тижнів), using locale plural rules. */
export function bookingLeadWeekUnit(
  weeks: number,
  locale: string,
  copy: BookingLeadWeekUnitCopy,
): string {
  const n = clampBookingLeadWeeks(weeks);
  const category = new Intl.PluralRules(locale).select(n);
  if (category === "one") return copy.one;
  if (category === "few") return copy.few;
  return copy.other;
}

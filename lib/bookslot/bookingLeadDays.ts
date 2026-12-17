/** Inclusive calendar days from today; matches server default. */
export const DEFAULT_BOOKING_LEAD_DAYS = 14;

/** Presets shown on studio profile: 1 week, 2 weeks, 3 weeks, 1 month. */
export const BOOKING_LEAD_DAY_OPTIONS = [7, 14, 21, 30] as const;

export type BookingLeadDaysCopy = {
  bookingLeadDays1Week: string;
  bookingLeadDays2Weeks: string;
  bookingLeadDays3Weeks: string;
  bookingLeadDays1Month: string;
  bookingLeadDaysNDays: string;
};

export function isBookingLeadDayOption(days: number): boolean {
  return (BOOKING_LEAD_DAY_OPTIONS as readonly number[]).includes(days);
}

/** Presets plus a stored custom value so an old number is not silently dropped. */
export function bookingLeadDayChoices(current: number): number[] {
  if (isBookingLeadDayOption(current)) {
    return [...BOOKING_LEAD_DAY_OPTIONS];
  }
  return [...BOOKING_LEAD_DAY_OPTIONS, current].sort((a, b) => a - b);
}

export function bookingLeadDaysLabel(days: number, copy: BookingLeadDaysCopy): string {
  if (days === 7) return copy.bookingLeadDays1Week;
  if (days === 14) return copy.bookingLeadDays2Weeks;
  if (days === 21) return copy.bookingLeadDays3Weeks;
  if (days === 30) return copy.bookingLeadDays1Month;
  return copy.bookingLeadDaysNDays.replace("{n}", String(days));
}

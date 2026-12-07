"use client";

import { CalendarDays, ChevronLeft } from "lucide-react";
import { parseLocalDayKey } from "@/lib/bookslot/monthGrid";
import type { UiCopy } from "@/lib/i18n/ui-strings";

function formatDateTile(dayKey: string, locale: string) {
  const date = parseLocalDayKey(dayKey);
  return {
    weekday: date.toLocaleDateString(locale, { weekday: "long" }),
    day: date.toLocaleDateString(locale, { day: "numeric" }),
    month: date.toLocaleDateString(locale, { month: "short" }).replace(/\.$/, ""),
  };
}

export function BookingDateCard({
  dayKey,
  locale,
  copy,
  onChangeDate,
  timeLine,
  compact = false,
}: {
  dayKey: string;
  locale: string;
  copy: UiCopy;
  onChangeDate: () => void;
  /** e.g. selected slot time on the contact step */
  timeLine?: string;
  compact?: boolean;
}) {
  const tile = formatDateTile(dayKey, locale);

  return (
    <div className={`booking-time-date-card${compact ? " booking-time-date-card--compact" : ""}`}>
      <div className="booking-time-date-tile" aria-hidden>
        <span className="booking-time-date-tile-month">{tile.month}</span>
        <span className="booking-time-date-tile-day">{tile.day}</span>
      </div>
      <div className="booking-time-date-copy min-w-0">
        <p className="booking-time-date-weekday first-letter:uppercase">{tile.weekday}</p>
        {timeLine ? <p className="booking-time-date-meta">{timeLine}</p> : null}
      </div>
      <button
        type="button"
        className="booking-time-date-edit focus-ring"
        onClick={onChangeDate}
        aria-label={`${copy.bookingChangeDate} — ${copy.date}`}
      >
        <CalendarDays className="size-4 shrink-0" aria-hidden />
        <span className="booking-time-date-edit-label">{copy.bookingChangeDate}</span>
        <ChevronLeft className="size-3.5 shrink-0 rotate-180 opacity-70" aria-hidden />
      </button>
    </div>
  );
}
"use client";

import { CalendarEventBlockContent } from "@/components/admin/CalendarEventBlockContent";
import { eventBlockStyle } from "@/lib/bookslot/eventStatus";
import type { ReservationPublicDto } from "@/lib/bookslot/types";
import { dayKey, dayLabel } from "@/lib/bookslot/calendarWeek";

type Props = {
  days: Date[];
  grouped: Record<string, ReservationPublicDto[]>;
  onConfirm: (id: string) => void;
  onCancel: (id: string) => void;
  weekdayLabels: readonly string[];
  timeLocale: string;
  locale: string;
  blockedLabel: string;
};

export function CalendarWeekGrid({
  days,
  grouped,
  onConfirm,
  onCancel,
  weekdayLabels,
  timeLocale,
  locale,
  blockedLabel,
}: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
      {days.map((day, index) => {
        const key = dayKey(day);
        const items = grouped[key] ?? [];
        return (
          <div key={key} className="glass-panel min-h-[140px] rounded-xl p-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground/60">
              {`${weekdayLabels[index] ?? dayLabel(index, day)} ${day.getDate()}.${day.getMonth() + 1}.`}
            </p>
            <ul className="space-y-2">
              {items.map((r) => (
                <li
                  key={r.id}
                  className="rounded-lg p-2 text-xs"
                  style={eventBlockStyle(r.status)}
                >
                  <CalendarEventBlockContent
                    reservation={r}
                    layout="list"
                    blockedLabel={blockedLabel}
                    locale={locale}
                    timeLocale={timeLocale}
                  />
                  <p className="mt-1 uppercase text-[10px] text-foreground/50">{r.status}</p>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {r.status === "PENDING" && (
                      <button
                        type="button"
                        className="focus-visible:ring-2 focus-visible:ring-[var(--accent,#c9a27a)] rounded px-1.5 py-0.5"
                        onClick={() => onConfirm(r.id)}
                      >
                        ✓
                      </button>
                    )}
                    {r.status !== "CANCELLED" && (
                      <button
                        type="button"
                        className="focus-visible:ring-2 focus-visible:ring-red-400 rounded px-1.5 py-0.5 text-red-600"
                        onClick={() => onCancel(r.id)}
                      >
                        ×
                      </button>
                    )}
                  </div>
                </li>
              ))}
              {items.length === 0 && <li className="text-[11px] text-foreground/40">—</li>}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
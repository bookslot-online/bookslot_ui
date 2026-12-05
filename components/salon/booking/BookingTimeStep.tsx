"use client";

import type { PublicSlot } from "@/lib/bookslot/availabilityApi";
import { groupDaySlotsByPeriod, type SlotPeriod } from "@/lib/bookslot/groupDaySlots";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { BookingDateCard } from "./BookingDateCard";

function periodLabel(period: SlotPeriod, copy: UiCopy): string {
  if (period === "morning") return copy.bookingTimeMorning;
  if (period === "afternoon") return copy.bookingTimeAfternoon;
  return copy.bookingTimeEvening;
}

export function BookingTimeStep({
  dayKey,
  locale,
  copy,
  slots,
  slotsLoading,
  slotChecking,
  selectedStartsAt,
  conflictError,
  onChangeDate,
  onPickSlot,
}: {
  dayKey: string;
  locale: string;
  copy: UiCopy;
  slots: PublicSlot[];
  slotsLoading: boolean;
  slotChecking: boolean;
  selectedStartsAt: string | null;
  conflictError: string | null;
  onChangeDate: () => void;
  onPickSlot: (slot: PublicSlot) => void;
}) {
  const groups = groupDaySlotsByPeriod(slots);

  return (
    <div className="booking-time-step">
      {dayKey ? (
        <BookingDateCard dayKey={dayKey} locale={locale} copy={copy} onChangeDate={onChangeDate} />
      ) : null}

      <div className="booking-time-panel">
        <p className="sr-only">{slots.length > 0 ? `${copy.time}. ${copy.bookingTapTime}` : copy.time}</p>

        {slotsLoading && dayKey ? (
          <div className="booking-time-grid booking-time-grid--loading" aria-busy>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="booking-time-slot booking-time-slot--skeleton" />
            ))}
          </div>
        ) : !dayKey ? (
          <p className="booking-time-empty">{copy.stepPickDate}</p>
        ) : slots.length === 0 ? (
          <p className="booking-time-empty">{copy.noFreeSlots}</p>
        ) : (
          <div className="booking-time-grid booking-time-grid--grouped" role="listbox" aria-label={copy.time}>
            {groups.map(({ period, slots: periodSlots }) => (
              <div key={period} className="contents">
                <p className="booking-time-group-label booking-time-group-label--span">
                  {periodLabel(period, copy)}
                </p>
                {periodSlots.map((item) => {
                  const active = selectedStartsAt === item.startsAt;
                  const busy = slotChecking && active;
                  return (
                    <button
                      key={item.startsAt}
                      type="button"
                      role="option"
                      aria-selected={active}
                      disabled={slotChecking}
                      onClick={() => onPickSlot(item)}
                      className={`booking-time-slot focus-ring ${active ? "is-active" : ""} ${busy ? "is-busy" : ""}`}
                    >
                      {item.localTime}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {conflictError ? <p className="booking-time-error">{conflictError}</p> : null}
      </div>
    </div>
  );
}
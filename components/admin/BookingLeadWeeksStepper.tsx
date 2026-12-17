"use client";

import { Minus, Plus } from "lucide-react";
import {
  MAX_BOOKING_LEAD_WEEKS,
  MIN_BOOKING_LEAD_WEEKS,
  clampBookingLeadWeeks,
} from "@/lib/bookslot/bookingLeadDays";

export function BookingLeadWeeksStepper({
  value,
  disabled,
  label,
  decreaseLabel,
  increaseLabel,
  unit,
  onChange,
}: {
  value: number;
  disabled?: boolean;
  label: string;
  decreaseLabel: string;
  increaseLabel: string;
  unit: string;
  onChange: (weeks: number) => void;
}) {
  const weeks = clampBookingLeadWeeks(value);
  const atMin = weeks <= MIN_BOOKING_LEAD_WEEKS;
  const atMax = weeks >= MAX_BOOKING_LEAD_WEEKS;

  function step(delta: number) {
    if (disabled) return;
    onChange(clampBookingLeadWeeks(weeks + delta));
  }

  return (
    <div className="week-stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="week-stepper-btn focus-ring"
        disabled={disabled || atMin}
        aria-label={decreaseLabel}
        onClick={() => step(-1)}
      >
        <Minus className="size-4" strokeWidth={2} aria-hidden />
      </button>
      <p className="week-stepper-value" aria-live="polite">
        <span className="week-stepper-count">{weeks}</span>
        <span className="week-stepper-unit">{unit}</span>
      </p>
      <button
        type="button"
        className="week-stepper-btn focus-ring"
        disabled={disabled || atMax}
        aria-label={increaseLabel}
        onClick={() => step(1)}
      >
        <Plus className="size-4" strokeWidth={2} aria-hidden />
      </button>
    </div>
  );
}

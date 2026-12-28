"use client";

import { DateField } from "@/components/ui/DateField";
import { TimeField } from "@/components/ui/TimeField";

export function DateTimeField({
  date,
  time,
  onDateChange,
  onTimeChange,
  dateLabel,
  timeLabel,
  disabled,
  minDate,
  maxDate,
}: {
  date: string;
  time: string;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
  dateLabel?: string;
  timeLabel?: string;
  disabled?: boolean;
  minDate?: string;
  maxDate?: string;
}) {
  return (
    <div className="datetime-field">
      <DateField
        value={date}
        min={minDate}
        max={maxDate}
        disabled={disabled}
        aria-label={dateLabel}
        onChange={onDateChange}
      />
      <TimeField
        compact
        value={time}
        disabled={disabled}
        aria-label={timeLabel}
        onChange={(event) => onTimeChange(event.target.value)}
      />
    </div>
  );
}

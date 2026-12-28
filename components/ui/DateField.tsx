"use client";

import { useId, useRef, useState } from "react";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { BookingCalendar } from "@/components/salon/booking/BookingCalendar";
import { PickerOverlay } from "@/components/ui/PickerOverlay";
import { parseLocalDayKey } from "@/lib/bookslot/monthGrid";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const POPOVER_WIDTH = 320;
const POPOVER_HEIGHT = 360;

type DateFieldProps = {
  className?: string;
  compact?: boolean;
  disabled?: boolean;
  value?: string;
  min?: string;
  max?: string;
  name?: string;
  id?: string;
  "aria-label"?: string;
  labelledBy?: string;
  onChange?: (value: string) => void;
};

export function DateField({
  className = "",
  compact = false,
  disabled,
  value,
  min,
  max,
  name,
  id,
  "aria-label": ariaLabel,
  labelledBy,
  onChange,
}: DateFieldProps) {
  const t = useBookslotTranslation();
  const { locale } = useAppLocale();
  const dateLocale = intlLocale(locale);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const day = typeof value === "string" && DATE_PATTERN.test(value) ? value : "";
  const display = day
    ? parseLocalDayKey(day).toLocaleDateString(dateLocale, { day: "numeric", month: "short", year: "numeric" })
    : "––.––.––––";

  return (
    <div className={`date-field-root ${compact ? "date-field-root-compact" : ""}`.trim()}>
      <input type="hidden" name={name} id={id} value={day} disabled={disabled} />
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={`field-control date-field disabled:opacity-40 ${compact ? "date-field-compact" : ""} ${className}`.trim()}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        data-empty={day ? "false" : "true"}
        data-open={open ? "true" : "false"}
        onClick={() => {
          if (disabled) return;
          setOpen((current) => !current);
        }}
      >
        {display}
      </button>
      <PickerOverlay
        open={open}
        triggerRef={triggerRef}
        onClose={() => setOpen(false)}
        ariaLabel={ariaLabel}
        labelledBy={labelledBy}
        desktopWidth={POPOVER_WIDTH}
        desktopHeight={POPOVER_HEIGHT}
        doneLabel={t.admin.confirm}
      >
        <div id={listId}>
          <BookingCalendar
            compact
            className="date-picker-calendar"
            value={day}
            min={min}
            max={max}
            locale={dateLocale}
            labelledBy={labelledBy}
            onChange={(next) => {
              onChange?.(next);
              setOpen(false);
            }}
          />
        </div>
      </PickerOverlay>
    </div>
  );
}

"use client";

import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PickerOverlay } from "@/components/ui/PickerOverlay";
import { clockHours, clockMinutes, formatClockTime, parseClockTime } from "@/lib/bookslot/clockTime";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";

const WHEEL_ITEM_PX = 36;
const POPOVER_WIDTH = 184;
const POPOVER_HEIGHT = 228;

type TimeFieldProps = {
  className?: string;
  compact?: boolean;
  disabled?: boolean;
  value?: string;
  name?: string;
  id?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  onChange?: (event: { target: { value: string } }) => void;
};

export function TimeField({
  className = "",
  compact = false,
  disabled,
  value,
  onChange,
  name,
  id,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: TimeFieldProps) {
  const t = useBookslotTranslation();
  const parsed = parseClockTime(typeof value === "string" ? value : "");
  const display = parsed ? formatClockTime(parsed.hour, parsed.minute) : "--:--";
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  function emit(hour: number, minute: number) {
    onChange?.({ target: { value: formatClockTime(hour, minute) } });
  }

  const hour = parsed?.hour ?? 9;
  const minute = parsed?.minute ?? 0;
  const minutes = useMemo(() => clockMinutes(parsed?.minute), [parsed?.minute]);

  return (
    <div className={`time-field-root ${compact ? "time-field-root-compact" : ""}`.trim()}>
      <input type="hidden" name={name} id={id} value={typeof value === "string" ? value : ""} disabled={disabled} />
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={`field-control time-field disabled:opacity-40 ${compact ? "time-field-compact" : ""} ${className}`.trim()}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        data-empty={parsed ? "false" : "true"}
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
        ariaLabel={ariaLabel ?? "Time"}
        desktopWidth={POPOVER_WIDTH}
        desktopHeight={POPOVER_HEIGHT}
        doneLabel={t.admin.confirm}
      >
        <div id={listId} className="time-picker-wheels">
          <div className="time-picker-highlight" aria-hidden />
          <TimeWheel values={clockHours()} value={hour} ariaLabel="Hour" onChange={(nextHour) => emit(nextHour, minute)} />
          <span className="time-picker-colon" aria-hidden>
            :
          </span>
          <TimeWheel values={minutes} value={minute} ariaLabel="Minute" onChange={(nextMinute) => emit(hour, nextMinute)} />
        </div>
      </PickerOverlay>
    </div>
  );
}

function TimeWheel({
  values,
  value,
  ariaLabel,
  onChange,
}: {
  values: readonly number[];
  value: number;
  ariaLabel: string;
  onChange: (next: number) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const ignoreScroll = useRef(true);
  const scrollTimer = useRef<number>(0);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const index = Math.max(0, values.indexOf(value));
    ignoreScroll.current = true;
    scroller.scrollTop = index * wheelItemPx(scroller);
    const frame = requestAnimationFrame(() => {
      ignoreScroll.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [value, values]);

  function commitNearest() {
    const scroller = scrollerRef.current;
    if (!scroller || ignoreScroll.current) return;
    const item = wheelItemPx(scroller);
    const index = Math.min(values.length - 1, Math.max(0, Math.round(scroller.scrollTop / item)));
    const next = values[index];
    if (next != null && next !== value) onChange(next);
  }

  return (
    <div
      ref={scrollerRef}
      className="time-picker-wheel"
      role="listbox"
      aria-label={ariaLabel}
      tabIndex={0}
      onScroll={() => {
        window.clearTimeout(scrollTimer.current);
        scrollTimer.current = window.setTimeout(commitNearest, 80);
      }}
      onKeyDown={(event) => {
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        const index = Math.max(0, values.indexOf(value));
        const nextIndex = event.key === "ArrowDown" ? Math.min(values.length - 1, index + 1) : Math.max(0, index - 1);
        const next = values[nextIndex];
        if (next != null) onChange(next);
      }}
    >
      {values.map((item) => (
        <button
          key={item}
          type="button"
          role="option"
          aria-selected={item === value}
          data-selected={item === value ? "true" : "false"}
          className="time-picker-option"
          onClick={() => onChange(item)}
        >
          {String(item).padStart(2, "0")}
        </button>
      ))}
    </div>
  );
}

function wheelItemPx(scroller: HTMLDivElement) {
  const option = scroller.querySelector<HTMLElement>(".time-picker-option");
  return option?.offsetHeight || WHEEL_ITEM_PX;
}

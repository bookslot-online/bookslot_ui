"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { clockHours, clockMinutes, formatClockTime, parseClockTime } from "@/lib/bookslot/clockTime";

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
}: TimeFieldProps) {
  const parsed = parseClockTime(typeof value === "string" ? value : "");
  const display = parsed ? formatClockTime(parsed.hour, parsed.minute) : "--:--";
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const listId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    placePopover(triggerRef.current, setPos);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onPointer(event: PointerEvent) {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return;
      setOpen(false);
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onReposition() {
      placePopover(triggerRef.current, setPos);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open]);

  function emit(hour: number, minute: number) {
    const next = formatClockTime(hour, minute);
    onChange?.({ target: { value: next } });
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
      {open && mounted
        ? createPortal(
            <div
              ref={popoverRef}
              id={listId}
              role="dialog"
              aria-label={ariaLabel ?? "Time"}
              className="time-picker-popover glass-panel-strong"
              style={{ top: pos.top, left: pos.left }}
            >
              <div className="time-picker-wheels">
                <div className="time-picker-highlight" aria-hidden />
                <TimeWheel
                  values={clockHours()}
                  value={hour}
                  ariaLabel="Hour"
                  onChange={(nextHour) => emit(nextHour, minute)}
                />
                <span className="time-picker-colon" aria-hidden>
                  :
                </span>
                <TimeWheel
                  values={minutes}
                  value={minute}
                  ariaLabel="Minute"
                  onChange={(nextMinute) => emit(hour, nextMinute)}
                />
              </div>
            </div>,
            document.body,
          )
        : null}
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
    scroller.scrollTop = index * WHEEL_ITEM_PX;
    const frame = requestAnimationFrame(() => {
      ignoreScroll.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [value, values]);

  function commitNearest() {
    const scroller = scrollerRef.current;
    if (!scroller || ignoreScroll.current) return;
    const index = Math.min(values.length - 1, Math.max(0, Math.round(scroller.scrollTop / WHEEL_ITEM_PX)));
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

function placePopover(trigger: HTMLButtonElement | null, setPos: (next: { top: number; left: number }) => void) {
  if (!trigger) return;
  const box = trigger.getBoundingClientRect();
  let left = box.right - POPOVER_WIDTH;
  left = Math.min(Math.max(8, left), window.innerWidth - POPOVER_WIDTH - 8);
  let top = box.bottom + 8;
  if (top + POPOVER_HEIGHT > window.innerHeight - 8) {
    top = Math.max(8, box.top - POPOVER_HEIGHT - 8);
  }
  setPos({ top, left });
}

"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { localDayKey, startOfMonth } from "@/lib/bookslot/calendarRange";
import { mondayWeekdayLabels, monthGridMonday, parseLocalDayKey } from "@/lib/bookslot/monthGrid";

export function BookingCalendar({
  value,
  min,
  max,
  locale,
  labelledBy,
  bookableDates,
  compact,
  className = "",
  onChange,
}: {
  value: string;
  min?: string;
  max?: string;
  locale: string;
  labelledBy?: string;
  bookableDates?: Set<string>;
  compact?: boolean;
  className?: string;
  onChange: (dayKey: string) => void;
}) {
  const todayKey = localDayKey(new Date());
  const [view, setView] = useState(() =>
    startOfMonth(parseLocalDayKey(value || min || todayKey)),
  );
  const cells = useMemo(() => monthGridMonday(view), [view]);
  const weekdays = useMemo(() => mondayWeekdayLabels(locale), [locale]);
  const minMonth = min ? startOfMonth(parseLocalDayKey(min)) : null;
  const maxMonth = max ? startOfMonth(parseLocalDayKey(max)) : null;
  const canPrev = minMonth == null || view.getTime() > minMonth.getTime();
  const canNext = maxMonth == null || view.getTime() < maxMonth.getTime();
  const title = view.toLocaleDateString(locale, { month: "long", year: "numeric" });

  function shiftMonth(direction: -1 | 1) {
    const next = new Date(view);
    next.setMonth(next.getMonth() + direction);
    const clamped = startOfMonth(next);
    if (minMonth && clamped.getTime() < minMonth.getTime()) return;
    if (maxMonth && clamped.getTime() > maxMonth.getTime()) return;
    setView(clamped);
  }

  return (
    <div
      className={`rounded-[1.25rem] border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] ${
        compact ? "p-2.5" : "p-3 sm:p-4"
      } ${className}`.trim()}
    >
      <div className={`flex items-center justify-between gap-2 ${compact ? "mb-2" : "mb-3"}`}>
        <button
          type="button"
          className="focus-ring inline-flex size-9 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground disabled:opacity-30"
          aria-label="Previous month"
          disabled={!canPrev}
          onClick={() => shiftMonth(-1)}
        >
          <ChevronLeft className="size-5" strokeWidth={2.25} />
        </button>
        <p className="text-sm font-semibold capitalize tracking-tight">{title}</p>
        <button
          type="button"
          className="focus-ring inline-flex size-9 items-center justify-center rounded-full text-foreground/75 transition hover:bg-[color-mix(in_srgb,var(--foreground)_7%,transparent)] hover:text-foreground disabled:opacity-30"
          aria-label="Next month"
          disabled={!canNext}
          onClick={() => shiftMonth(1)}
        >
          <ChevronRight className="size-5" strokeWidth={2.25} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground">
        {weekdays.map((label, i) => (
          <span key={`${label}-${i}`}>{label}</span>
        ))}
      </div>
      <div role="grid" aria-labelledby={labelledBy} className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const disabled =
            (min != null && cell.key < min) ||
            (max != null && cell.key > max) ||
            (bookableDates != null && !bookableDates.has(cell.key));
          const selected = cell.key === value;
          const today = cell.key === todayKey;
          return (
            <button
              key={cell.key}
              type="button"
              role="gridcell"
              disabled={disabled}
              aria-pressed={selected}
              aria-current={today ? "date" : undefined}
              onClick={() => {
                onChange(cell.key);
                if (!cell.inMonth) setView(startOfMonth(cell.date));
              }}
              className={`focus-ring aspect-square rounded-full text-sm font-medium transition ${
                selected
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)] shadow-[0_6px_16px_color-mix(in_srgb,var(--accent)_35%,transparent)]"
                  : today
                    ? "ring-1 ring-[var(--accent)] text-foreground"
                    : cell.inMonth
                      ? "text-foreground hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                      : "text-muted-foreground/70 hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
              } disabled:pointer-events-none disabled:text-muted-foreground/35`}
            >
              {cell.date.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

"use client"

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Calendar, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from "lucide-react"
import clsx from "clsx"
import { getLocale, localeToBcp47Tag } from "@/lib/i18n/index"

type DatePickerProps = {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    disabled?: boolean
    /** Kept for API compatibility; the popover is always portaled to body now. */
    elevated?: boolean
    /** Optional minimum selectable date (YYYY-MM-DD). */
    min?: string
    /** Optional maximum selectable date (YYYY-MM-DD). */
    max?: string
    /** Show the clear control when a date is selected. Defaults to true. */
    clearable?: boolean
    id?: string
}

const POPOVER_WIDTH = 320
const POPOVER_GAP = 8

function toDateOnly(input: string | undefined): Date | null {
    if (!input) return null
    const d = new Date(`${input}T00:00:00`)
    return Number.isNaN(d.getTime()) ? null : d
}

function toISO(date: Date): string {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, "0")
    const d = String(date.getDate()).padStart(2, "0")
    return `${y}-${m}-${d}`
}

function isSameDay(a: Date, b: Date): boolean {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    )
}

function formatIsoDateDisplay(iso: string): string {
    const [y, m, d] = iso.split("-")
    if (!y || !m || !d) return ""
    return `${d}.${m}.${y}`
}

export function DatePicker({
    value,
    onChange,
    placeholder,
    disabled = false,
    elevated = false,
    min,
    max,
    clearable = true,
    id,
}: DatePickerProps) {
    const [open, setOpen] = useState(false)
    const [mounted, setMounted] = useState(false)
    const [view, setView] = useState<Date>(() => toDateOnly(value) ?? new Date())
    const [coords, setCoords] = useState<{ top: number; left: number; placeAbove: boolean }>({
        top: 0,
        left: 0,
        placeAbove: false,
    })
    const triggerRef = useRef<HTMLButtonElement | null>(null)
    const popoverRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (open) setView(toDateOnly(value) ?? new Date())
    }, [open, value])

    const place = () => {
        const trigger = triggerRef.current
        if (!trigger) return
        const r = trigger.getBoundingClientRect()
        const popH = popoverRef.current?.offsetHeight ?? 340
        const spaceBelow = window.innerHeight - (r.bottom + POPOVER_GAP)
        const placeAbove = spaceBelow < popH && r.top > popH + POPOVER_GAP
        const top = placeAbove
            ? Math.max(8, r.top - POPOVER_GAP - popH)
            : r.bottom + POPOVER_GAP
        let left = r.left
        if (left + POPOVER_WIDTH > window.innerWidth - 8) {
            left = Math.max(8, window.innerWidth - POPOVER_WIDTH - 8)
        }
        setCoords({ top, left, placeAbove })
    }

    useLayoutEffect(() => {
        if (!open) return
        place()
        const onScroll = () => place()
        const onResize = () => place()
        window.addEventListener("scroll", onScroll, true)
        window.addEventListener("resize", onResize)
        return () => {
            window.removeEventListener("scroll", onScroll, true)
            window.removeEventListener("resize", onResize)
        }
    }, [open])

    useEffect(() => {
        if (!open) return
        const onDoc = (e: MouseEvent) => {
            const target = e.target as Node
            if (triggerRef.current?.contains(target)) return
            if (popoverRef.current?.contains(target)) return
            setOpen(false)
        }
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation()
                setOpen(false)
            }
        }
        document.addEventListener("mousedown", onDoc)
        document.addEventListener("keydown", onEsc)
        return () => {
            document.removeEventListener("mousedown", onDoc)
            document.removeEventListener("keydown", onEsc)
        }
    }, [open])

    const locale = getLocale()
    const intlLocale = localeToBcp47Tag(locale)
    const monthLabel = useMemo(
        () => new Intl.DateTimeFormat(intlLocale, { month: "long", year: "numeric" }).format(view),
        [intlLocale, view]
    )
    const weekdayLabels = useMemo(() => {
        const fmt = new Intl.DateTimeFormat(intlLocale, { weekday: "narrow" })
        const base = new Date(2024, 0, 7)
        return Array.from({ length: 7 }, (_, i) => {
            const d = new Date(base)
            d.setDate(base.getDate() + i)
            return fmt.format(d)
        })
    }, [intlLocale])

    const selected = toDateOnly(value)
    const minDate = toDateOnly(min)
    const maxDate = toDateOnly(max)

    const grid = useMemo(() => {
        const firstOfMonth = new Date(view.getFullYear(), view.getMonth(), 1)
        const startOffset = (firstOfMonth.getDay() + 6) % 7
        const daysInMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate()
        const cells: (Date | null)[] = []
        for (let i = 0; i < startOffset; i++) cells.push(null)
        for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(view.getFullYear(), view.getMonth(), d))
        while (cells.length % 7 !== 0) cells.push(null)
        return cells
    }, [view])

    const displayValue = value ? formatIsoDateDisplay(value) : ""

    const isDisabled = (d: Date) =>
        (minDate != null && d < minDate) || (maxDate != null && d > maxDate)

    const shiftMonth = (delta: number) => {
        setView(prev => new Date(prev.getFullYear(), prev.getMonth() + delta, 1))
    }

    const shiftYear = (delta: number) => {
        setView(prev => new Date(prev.getFullYear() + delta, prev.getMonth(), 1))
    }

    const select = (d: Date) => {
        onChange(toISO(d))
        setOpen(false)
    }

    return (
        <div className={clsx("relative w-full", open && (elevated ? "z-[200]" : "z-30"))}>
            <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                id={id}
                onClick={() => setOpen(prev => !prev)}
                aria-haspopup="dialog"
                aria-expanded={open}
                className="flex h-10 w-full items-center gap-2 rounded-xl border border-black/[0.08] bg-transparent px-3 text-left text-sm text-zinc-900 transition hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[0.08] dark:text-zinc-100 dark:hover:bg-white/5"
            >
                <Calendar size={16} className="shrink-0 opacity-60" />
                <span className={clsx("flex-1 truncate", !selected && "text-zinc-400 dark:text-zinc-500")}>
                    {displayValue || placeholder || "—"}
                </span>
                {selected && !disabled && clearable ? (
                    <span
                        role="button"
                        tabIndex={-1}
                        onClick={e => {
                            e.stopPropagation()
                            onChange("")
                        }}
                        className="grid h-5 w-5 place-items-center rounded-full text-zinc-400 transition hover:bg-black/5 hover:text-zinc-700 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                        aria-label="Clear"
                    >
                        <X size={14} />
                    </span>
                ) : null}
            </button>

            {open && mounted
                ? createPortal(
                      <div
                          ref={popoverRef}
                          role="dialog"
                          aria-modal="true"
                          style={{
                              position: "fixed",
                              top: coords.top,
                              left: coords.left,
                              width: POPOVER_WIDTH,
                          }}
                          className="z-[400] rounded-2xl border border-black/10 bg-white p-3 shadow-2xl dark:border-white/10 dark:bg-[#0f1612]"
                      >
                          <div className="mb-2 flex items-center justify-between gap-1">
                              <div className="flex items-center gap-1">
                                  <button
                                      type="button"
                                      onClick={() => shiftYear(-1)}
                                      className="grid h-8 w-8 place-items-center rounded-lg border border-black/10 text-zinc-600 transition hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                                      aria-label="Previous year"
                                  >
                                      <ChevronsLeft size={16} />
                                  </button>
                                  <button
                                      type="button"
                                      onClick={() => shiftMonth(-1)}
                                      className="grid h-8 w-8 place-items-center rounded-lg border border-black/10 text-zinc-600 transition hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                                      aria-label="Previous month"
                                  >
                                      <ChevronLeft size={16} />
                                  </button>
                              </div>
                              <span className="text-sm font-semibold capitalize text-zinc-900 dark:text-zinc-100">
                                  {monthLabel}
                              </span>
                              <div className="flex items-center gap-1">
                                  <button
                                      type="button"
                                      onClick={() => shiftMonth(1)}
                                      className="grid h-8 w-8 place-items-center rounded-lg border border-black/10 text-zinc-600 transition hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                                      aria-label="Next month"
                                  >
                                      <ChevronRight size={16} />
                                  </button>
                                  <button
                                      type="button"
                                      onClick={() => shiftYear(1)}
                                      className="grid h-8 w-8 place-items-center rounded-lg border border-black/10 text-zinc-600 transition hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                                      aria-label="Next year"
                                  >
                                      <ChevronsRight size={16} />
                                  </button>
                              </div>
                          </div>

                          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[10px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                              {weekdayLabels.map((w, i) => (
                                  <span key={i} className="py-1">
                                      {w}
                                  </span>
                              ))}
                          </div>

                          <div className="grid grid-cols-7 gap-1">
                              {grid.map((d, i) => {
                                  if (!d) return <span key={i} />
                                  const disabledDay = isDisabled(d)
                                  const active = selected != null && isSameDay(d, selected)
                                  return (
                                      <button
                                          key={i}
                                          type="button"
                                          disabled={disabledDay}
                                          onClick={() => select(d)}
                                          className={clsx(
                                              "h-9 rounded-lg text-sm transition",
                                              active
                                                  ? "bg-rose-600 font-semibold text-white"
                                                  : disabledDay
                                                    ? "cursor-not-allowed text-zinc-300 dark:text-zinc-600"
                                                    : "text-zinc-700 hover:bg-black/5 dark:text-zinc-200 dark:hover:bg-white/10"
                                          )}
                                      >
                                          {d.getDate()}
                                      </button>
                                  )
                              })}
                          </div>
                      </div>,
                      document.body
                  )
                : null}
        </div>
    )
}

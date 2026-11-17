"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check, Clock } from "lucide-react"
import clsx from "clsx"

type TimePickerProps = {
    value: string
    options: string[]
    onChange: (value: string) => void
    placeholder?: string
    disabled?: boolean
    id?: string
}

const POPOVER_GAP = 8
const POPOVER_MAX_HEIGHT = 256

export function TimePicker({
    value,
    options,
    onChange,
    placeholder,
    disabled = false,
    id,
}: TimePickerProps) {
    const [open, setOpen] = useState(false)
    const [mounted, setMounted] = useState(false)
    const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
        top: 0,
        left: 0,
        width: 0,
    })
    const triggerRef = useRef<HTMLButtonElement | null>(null)
    const popoverRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        setMounted(true)
    }, [])

    const place = () => {
        const trigger = triggerRef.current
        if (!trigger) return
        const r = trigger.getBoundingClientRect()
        const popH = Math.min(POPOVER_MAX_HEIGHT, popoverRef.current?.offsetHeight ?? POPOVER_MAX_HEIGHT)
        const spaceBelow = window.innerHeight - (r.bottom + POPOVER_GAP)
        const placeAbove = spaceBelow < popH && r.top > popH + POPOVER_GAP
        const top = placeAbove ? Math.max(8, r.top - POPOVER_GAP - popH) : r.bottom + POPOVER_GAP
        setCoords({ top, left: r.left, width: r.width })
    }

    useLayoutEffect(() => {
        if (!open) return
        place()
        const onWin = () => place()
        window.addEventListener("scroll", onWin, true)
        window.addEventListener("resize", onWin)
        return () => {
            window.removeEventListener("scroll", onWin, true)
            window.removeEventListener("resize", onWin)
        }
    }, [open, options.length])

    useEffect(() => {
        if (!open) return
        const onDoc = (e: MouseEvent) => {
            const target = e.target as Node
            if (triggerRef.current?.contains(target) || popoverRef.current?.contains(target)) return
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

    useEffect(() => {
        if (!open || !value) return
        const el = popoverRef.current?.querySelector<HTMLElement>("[data-selected=true]")
        el?.scrollIntoView({ block: "nearest" })
    }, [open, value])

    const display = value && options.includes(value) ? value : ""

    return (
        <div className="relative w-full">
            <button
                ref={triggerRef}
                type="button"
                disabled={disabled}
                id={id}
                onClick={() => {
                    if (disabled) return
                    setOpen(prev => !prev)
                }}
                aria-haspopup="listbox"
                aria-expanded={open}
                className="flex h-10 w-full items-center gap-2 rounded-xl border border-black/[0.08] bg-transparent px-3 text-left text-sm text-zinc-900 transition hover:bg-black/[0.03] disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/[0.08] dark:text-zinc-100 dark:hover:bg-white/5"
            >
                <Clock size={16} className="shrink-0 opacity-60" />
                <span className={clsx("flex-1 truncate tabular-nums", !display && "text-zinc-400 dark:text-zinc-500")}>
                    {display || placeholder || "—"}
                </span>
            </button>

            {open && mounted
                ? createPortal(
                      <div
                          ref={popoverRef}
                          role="listbox"
                          style={{
                              position: "fixed",
                              top: coords.top,
                              left: coords.left,
                              width: Math.max(coords.width, 140),
                              maxHeight: POPOVER_MAX_HEIGHT,
                          }}
                          className="custom-scrollbar z-[400] overflow-auto rounded-2xl border border-black/10 bg-white p-1.5 shadow-2xl dark:border-white/10 dark:bg-[#0f1612]"
                      >
                          {options.map(hm => {
                              const active = hm === value
                              return (
                                  <button
                                      key={hm}
                                      type="button"
                                      role="option"
                                      aria-selected={active}
                                      data-selected={active ? "true" : undefined}
                                      onClick={() => {
                                          onChange(hm)
                                          setOpen(false)
                                      }}
                                      className={clsx(
                                          "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm tabular-nums transition",
                                          active
                                              ? "bg-sushiboss-brown/15 font-semibold text-zinc-900 dark:bg-sushiboss-brown/25 dark:text-sushiboss-dust"
                                              : "text-zinc-700 hover:bg-black/5 dark:text-zinc-200 dark:hover:bg-white/10"
                                      )}
                                  >
                                      {hm}
                                      {active ? <Check size={16} className="opacity-80" aria-hidden /> : null}
                                  </button>
                              )
                          })}
                      </div>,
                      document.body
                  )
                : null}
        </div>
    )
}

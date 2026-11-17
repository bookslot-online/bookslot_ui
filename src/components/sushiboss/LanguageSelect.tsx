"use client"

import { useEffect, useRef, useState } from "react"
import clsx from "clsx"
import { Check, ChevronDown } from "lucide-react"
import type { Locale } from "@/lib/i18n/types"

export type LanguageSelectOption = { id: Locale; label: string }

export function LanguageSelect({
    options,
    value,
    onChange,
    menuPlacement = "below",
}: {
    options: LanguageSelectOption[]
    value: Locale
    onChange: (value: Locale) => void
    /** Open above the trigger when a button sits directly below (e.g. profile setup). */
    menuPlacement?: "above" | "below"
}) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement | null>(null)

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("mousedown", onDoc)
        document.addEventListener("keydown", onEsc)
        return () => {
            document.removeEventListener("mousedown", onDoc)
            document.removeEventListener("keydown", onEsc)
        }
    }, [])

    const selected = options.find(option => option.id === value) ?? options[0]

    return (
        <div className={clsx("relative w-full", open && "z-30")} ref={ref}>
            <button
                type="button"
                className="h-11 w-full rounded-2xl border border-black/10 dark:border-white/10 bg-white/90 dark:bg-white/5 backdrop-blur px-3 text-left flex items-center justify-between hover:bg-white/95 dark:hover:bg-white/10 transition"
                onClick={() => setOpen(prev => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className="font-medium mb-0.5 text-zinc-900 dark:text-zinc-100">{selected.label}</span>
                <ChevronDown size={16} className="opacity-70 shrink-0" />
            </button>

            {open && (
                <div
                    role="listbox"
                    className={clsx(
                        "absolute left-0 z-[100] max-h-64 w-full overflow-auto rounded-2xl border border-black/10 dark:border-white/10 bg-white/95 dark:bg-zinc-900/95 backdrop-blur shadow-2xl",
                        menuPlacement === "above" ? "bottom-full mb-2" : "top-full mt-2"
                    )}
                >
                    {options.map(option => {
                        const active = option.id === value
                        return (
                            <button
                                key={option.id}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                    onChange(option.id)
                                    setOpen(false)
                                }}
                                className={clsx(
                                    "relative w-full text-left transition rounded-xl flex items-center py-2 pr-3",
                                    active
                                        ? "pl-8 border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/10 backdrop-blur shadow-sm"
                                        : "pl-3 hover:bg-black/5 dark:hover:bg-white/10"
                                )}
                            >
                                {active && (
                                    <span className="absolute left-2 top-1/2 -translate-y-1/2 grid place-items-center w-5 h-5 text-zinc-900 dark:text-zinc-100">
                                        <Check size={16} />
                                    </span>
                                )}
                                <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{option.label}</div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

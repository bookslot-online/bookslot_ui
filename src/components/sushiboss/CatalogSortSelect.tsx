"use client"

import { useEffect, useRef, useState } from "react"
import clsx from "clsx"
import { Check, ChevronDown } from "lucide-react"
import type { ShopCatalogSortId } from "@/lib/sushiboss/shopCatalogSort"

export type CatalogSortSelectOption = { id: ShopCatalogSortId; label: string }

export function CatalogSortSelect({
    options,
    value,
    onChange,
    ariaLabel,
}: {
    options: CatalogSortSelectOption[]
    value: ShopCatalogSortId
    onChange: (value: ShopCatalogSortId) => void
    ariaLabel: string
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
        <div className="relative shrink-0 sm:min-w-[10.5rem]" ref={ref}>
            <button
                type="button"
                className={clsx(
                    "flex w-full items-center justify-between gap-2 rounded-full border py-1.5 pl-3.5 pr-3 text-left text-sm font-medium transition",
                    "border-black/12 bg-white/80 text-zinc-800 hover:bg-white/95",
                    "dark:border-sushiboss-ash/25 dark:bg-black/30 dark:text-sushiboss-dust dark:hover:bg-black/40",
                    open && "ring-2 ring-sushiboss-brown/15 dark:ring-sushiboss-brown/25"
                )}
                onClick={() => setOpen(prev => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={ariaLabel}
            >
                <span className="truncate">{selected.label}</span>
                <ChevronDown
                    size={16}
                    className={clsx(
                        "shrink-0 opacity-70 transition-transform duration-200",
                        open && "rotate-180"
                    )}
                    aria-hidden
                />
            </button>

            {open && (
                <div
                    role="listbox"
                    aria-label={ariaLabel}
                    className="absolute left-0 top-[calc(100%+0.5rem)] z-50 min-w-full overflow-hidden rounded-2xl border border-black/10 bg-white/95 shadow-2xl backdrop-blur dark:border-sushiboss-ash/20 dark:bg-[#0b120e] dark:backdrop-blur-none"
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
                                    "relative flex w-full items-center py-2 pr-3 text-left transition",
                                    active
                                        ? "rounded-xl border border-black/10 bg-white/80 pl-8 shadow-sm backdrop-blur dark:border-sushiboss-ash/20 dark:bg-[#1a2520]"
                                        : "pl-3 hover:bg-black/5 dark:hover:bg-[#162019]"
                                )}
                            >
                                {active && (
                                    <span className="absolute left-2 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center text-zinc-900 dark:text-sushiboss-dust">
                                        <Check size={16} />
                                    </span>
                                )}
                                <div
                                    className={clsx(
                                        "text-sm",
                                        active
                                            ? "font-medium text-zinc-900 dark:text-sushiboss-dust"
                                            : "font-medium text-zinc-700 dark:text-zinc-300"
                                    )}
                                >
                                    {option.label}
                                </div>
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

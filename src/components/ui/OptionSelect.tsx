"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import clsx from "clsx"
import { Check, ChevronDown } from "lucide-react"

export type OptionSelectItem<T extends string> = { id: T; label: string }

type OptionSelectProps<T extends string> = {
    options: OptionSelectItem<T>[]
    value: T
    onChange: (value: T) => void
    disabled?: boolean
    menuPlacement?: "above" | "below"
    /** Raise stacking when used inside modals. */
    elevated?: boolean
}

export function OptionSelect<T extends string>({
    options,
    value,
    onChange,
    disabled = false,
    menuPlacement = "below",
    elevated = false,
}: OptionSelectProps<T>) {
    const [open, setOpen] = useState(false)
    const [mounted, setMounted] = useState(false)
    const buttonRef = useRef<HTMLButtonElement | null>(null)
    const menuRef = useRef<HTMLDivElement | null>(null)
    const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({})

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            const target = e.target as Node
            if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) {
                return
            }
            setOpen(false)
        }
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape" && open) {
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

    const updateMenuPos = () => {
        const el = buttonRef.current
        if (!el) return
        const rect = el.getBoundingClientRect()
        const zIndex = elevated ? 10100 : 10000

        if (menuPlacement === "above") {
            setMenuStyle({
                position: "fixed",
                top: rect.top - 8,
                left: rect.left,
                width: rect.width,
                transform: "translateY(-100%)",
                zIndex,
            })
        } else {
            setMenuStyle({
                position: "fixed",
                top: rect.bottom + 8,
                left: rect.left,
                width: rect.width,
                zIndex,
            })
        }
    }

    useEffect(() => {
        if (!open) return
        updateMenuPos()
        const onWin = () => updateMenuPos()
        window.addEventListener("resize", onWin)
        window.addEventListener("scroll", onWin, true)
        return () => {
            window.removeEventListener("resize", onWin)
            window.removeEventListener("scroll", onWin, true)
        }
    }, [open, menuPlacement])

    const selected = options.find((option) => option.id === value) ?? options[0]

    return (
        <div className="relative w-full">
            <button
                ref={buttonRef}
                type="button"
                disabled={disabled}
                className={clsx(
                    "flex h-11 w-full items-center justify-between rounded-2xl border border-black/10 px-3 text-left backdrop-blur transition",
                    "bg-white/90 shadow-md focus:outline-none focus:ring-2 focus:ring-rose-500/40",
                    "dark:border-white/10 dark:bg-white/5",
                    disabled
                        ? "cursor-not-allowed opacity-60"
                        : "hover:bg-white/95 hover:shadow-lg dark:hover:bg-white/10"
                )}
                onClick={() => {
                    if (disabled) return
                    setOpen((prev) => !prev)
                }}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className="mb-0.5 truncate font-medium text-zinc-900 dark:text-zinc-100">
                    {selected?.label ?? "—"}
                </span>
                <ChevronDown
                    size={16}
                    className={clsx("shrink-0 opacity-70 transition-transform duration-200", open && "rotate-180")}
                />
            </button>

            {open &&
                mounted &&
                createPortal(
                    <div
                        ref={menuRef}
                        style={menuStyle}
                        role="listbox"
                        className="max-h-64 overflow-auto rounded-2xl border border-black/10 bg-white/95 shadow-2xl backdrop-blur dark:border-white/10 dark:bg-zinc-900/95"
                    >
                        {options.map((option) => {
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
                                        "relative flex w-full items-center rounded-xl py-2 pr-3 text-left transition",
                                        active
                                            ? "border border-black/10 bg-white/80 pl-8 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/10"
                                            : "pl-3 hover:bg-black/5 dark:hover:bg-white/10"
                                    )}
                                >
                                    {active && (
                                        <span className="absolute left-2 top-1/2 grid h-5 w-5 -translate-y-1/2 place-items-center text-zinc-900 dark:text-zinc-100">
                                            <Check size={16} />
                                        </span>
                                    )}
                                    <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                        {option.label}
                                    </div>
                                </button>
                            )
                        })}
                    </div>,
                    document.body
                )}
        </div>
    )
}

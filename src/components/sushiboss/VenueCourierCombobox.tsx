"use client"

import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent } from "react"
import clsx from "clsx"

const FIELD_CLS =
    "h-10 w-full rounded-xl border border-black/10 bg-white/90 py-2 pl-3 pr-10 text-base text-zinc-900 outline-none transition focus:border-rose-500/50 focus:ring-0 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 sm:text-sm"

const OPTION_CLS =
    "flex w-full px-3 py-2.5 text-left text-sm text-zinc-700 transition active:bg-rose-500/10 sm:py-2 sm:hover:bg-rose-500/10 dark:text-zinc-300 dark:active:bg-white/5 sm:dark:hover:bg-white/5"

export type VenueCourierOption = {
    login: string
    firstName: string
    lastName: string
    phone?: string | null
}

type VenueCourierComboboxProps = {
    couriers: VenueCourierOption[]
    value: VenueCourierOption | null
    onChange: (courier: VenueCourierOption | null) => void
    placeholder: string
    emptyLabel: string
    noMatchLabel: string
    formatLabel: (courier: VenueCourierOption) => string
}

export function VenueCourierCombobox({
    couriers,
    value,
    onChange,
    placeholder,
    emptyLabel,
    noMatchLabel,
    formatLabel,
}: VenueCourierComboboxProps) {
    const listId = useId()
    const rootRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const [open, setOpen] = useState(false)
    const [query, setQuery] = useState("")

    const selectedLabel = value ? formatLabel(value) : ""

    useEffect(() => {
        if (!open) setQuery(selectedLabel)
    }, [open, selectedLabel])

    const filteredCouriers = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!q) return couriers
        return couriers.filter((courier) => {
            const hay = `${courier.firstName} ${courier.lastName} ${courier.login}`.toLowerCase()
            return hay.includes(q)
        })
    }, [couriers, query])

    const close = useCallback(() => {
        setOpen(false)
        setQuery(selectedLabel)
        inputRef.current?.blur()
    }, [selectedLabel])

    const openForSearch = useCallback(() => {
        setOpen(true)
        setQuery("")
    }, [])

    const pickCourier = useCallback(
        (courier: VenueCourierOption) => {
            onChange(courier)
            setQuery(formatLabel(courier))
            setOpen(false)
            inputRef.current?.blur()
        },
        [formatLabel, onChange]
    )

    useEffect(() => {
        if (!open) return

        const onPointerDownOutside = (event: PointerEvent) => {
            if (rootRef.current?.contains(event.target as Node)) return
            close()
        }

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") close()
        }

        const timer = window.setTimeout(() => {
            document.addEventListener("pointerdown", onPointerDownOutside)
        }, 0)

        document.addEventListener("keydown", onKeyDown)

        return () => {
            window.clearTimeout(timer)
            document.removeEventListener("pointerdown", onPointerDownOutside)
            document.removeEventListener("keydown", onKeyDown)
        }
    }, [close, open])

    return (
        <div ref={rootRef} className="relative">
            <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded={open}
                aria-controls={open ? listId : undefined}
                aria-autocomplete="list"
                value={open ? query : selectedLabel}
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                    setQuery(event.target.value)
                    setOpen(true)
                }}
                onFocus={openForSearch}
                placeholder={placeholder}
                className={FIELD_CLS}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="search"
                inputMode="search"
            />
            <button
                type="button"
                tabIndex={-1}
                aria-label={placeholder}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-zinc-500"
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => {
                    if (open) {
                        close()
                        return
                    }
                    openForSearch()
                    inputRef.current?.focus()
                }}
            >
                <span className="text-xs" aria-hidden>
                    ▾
                </span>
            </button>

            {open ? (
                <div
                    id={listId}
                    role="listbox"
                    className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-auto rounded-xl border border-black/10 bg-white py-1 text-sm shadow-lg dark:border-white/10 dark:bg-[#141a16]"
                >
                    {filteredCouriers.length === 0 ? (
                        <div className="px-3 py-2 text-zinc-500">
                            {couriers.length === 0 ? emptyLabel : noMatchLabel}
                        </div>
                    ) : (
                        filteredCouriers.map((courier) => {
                            const active = value?.login === courier.login
                            return (
                                <button
                                    key={courier.login}
                                    type="button"
                                    role="option"
                                    aria-selected={active}
                                    className={clsx(
                                        OPTION_CLS,
                                        active && "bg-rose-500/10 font-medium text-zinc-900 dark:text-zinc-100"
                                    )}
                                    onPointerDown={(event) => event.preventDefault()}
                                    onClick={() => pickCourier(courier)}
                                >
                                    {formatLabel(courier)}
                                </button>
                            )
                        })
                    )}
                </div>
            ) : null}
        </div>
    )
}

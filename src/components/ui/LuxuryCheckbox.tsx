"use client"

import clsx from "clsx"
import { Check } from "lucide-react"

export function LuxuryCheckbox({
    checked,
    onChange,
    id,
    disabled,
    className,
    "aria-label": ariaLabel,
}: {
    checked: boolean
    onChange: (next: boolean) => void
    id?: string
    disabled?: boolean
    className?: string
    "aria-label"?: string
}) {
    return (
        <button
            type="button"
            id={id}
            role="checkbox"
            aria-checked={checked}
            aria-label={ariaLabel}
            disabled={disabled}
            onClick={() => !disabled && onChange(!checked)}
            className={clsx(
                "relative flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border-2 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sushiboss-brown/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:cursor-not-allowed disabled:opacity-40",
                checked
                    ? "border-sushiboss-brown bg-gradient-to-br from-sushiboss-chestnut/95 to-sushiboss-brown shadow-sm"
                    : "border-zinc-300 bg-white/80 dark:border-sushiboss-ash/50 dark:bg-white/5",
                className
            )}
        >
            <Check
                className={clsx(
                    "h-3.5 w-3.5 stroke-[3] text-white transition dark:text-sushiboss-dust",
                    checked ? "opacity-100 scale-100" : "opacity-0 scale-75"
                )}
                aria-hidden
            />
        </button>
    )
}

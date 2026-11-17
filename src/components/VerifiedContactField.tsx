"use client"

import type { LucideIcon } from "lucide-react"
import clsx from "clsx"
import { Plus } from "lucide-react"

type Props = {
    label: string
    icon: LucideIcon
    value: string
    addLabel: string
    changeLabel: string
    onAdd: () => void
    onChange: () => void
    disabled?: boolean
}

export function VerifiedContactField({
    label,
    icon: Icon,
    value,
    addLabel,
    changeLabel,
    onAdd,
    onChange,
    disabled = false,
}: Props) {
    const hasValue = value.trim().length > 0

    return (
        <div>
            <label className="block mb-1.5 text-sm text-zinc-700 dark:text-zinc-300" suppressHydrationWarning>
                {label}
            </label>
            {hasValue ? (
                <div
                    className={clsx(
                        "glass flex items-center gap-3 min-h-11 px-3 py-2 rounded-2xl",
                        "bg-white/90 dark:bg-white/5 shadow-md"
                    )}
                >
                    <Icon size={16} className="opacity-70 shrink-0 text-zinc-600 dark:text-zinc-400" />
                    <span className="flex-1 min-w-0 text-sm font-medium text-zinc-900 dark:text-zinc-100 break-all">
                        {value}
                    </span>
                    <button
                        type="button"
                        onClick={onChange}
                        disabled={disabled}
                        className="shrink-0 text-sm font-medium px-3 py-1.5 rounded-xl border border-black/10 dark:border-white/15 bg-white/80 dark:bg-white/10 hover:bg-white dark:hover:bg-white/15 transition disabled:opacity-50 text-zinc-800 dark:text-zinc-200"
                    >
                        {changeLabel}
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={onAdd}
                    disabled={disabled}
                    className={clsx(
                        "w-full sm:w-auto min-h-11 px-5 rounded-2xl",
                        "inline-flex items-center justify-center gap-2",
                        "btn-primary shadow-md hover:shadow-lg transition-shadow",
                        "disabled:opacity-50"
                    )}
                >
                    <Plus size={18} strokeWidth={2.25} />
                    <span>{addLabel}</span>
                </button>
            )}
        </div>
    )
}

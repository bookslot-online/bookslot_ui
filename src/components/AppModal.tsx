"use client"

import { useEffect, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"

type AppModalProps = {
    open: boolean
    onClose: () => void
    title: string
    children: ReactNode
    /** Called on Enter when focus is not in a multiline field. */
    onEnter?: () => void
    maxWidthClass?: string
    showCloseButton?: boolean
    closeOnBackdrop?: boolean
    zIndexClass?: string
    panelClassName?: string
}

/**
 * Full-viewport modal via document.body portal.
 * Must not render inside `.glass` (transform creates a fixed containing block).
 */
export function AppModal({
    open,
    onClose,
    title,
    children,
    onEnter,
    maxWidthClass = "max-w-xl",
    showCloseButton = true,
    closeOnBackdrop = true,
    zIndexClass = "z-[150]",
    panelClassName,
}: AppModalProps) {
    const t = useTranslation()
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault()
                onClose()
                return
            }
            if (e.key === "Enter" && !e.shiftKey && onEnter) {
                const target = e.target as HTMLElement | null
                if (target?.tagName === "TEXTAREA") return
                e.preventDefault()
                onEnter()
            }
        }
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [open, onClose, onEnter])

    if (!open || !mounted) return null

    return createPortal(
        <div className={clsx("fixed inset-0 flex items-center justify-center p-4", zIndexClass)}>
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={closeOnBackdrop ? onClose : undefined}
                aria-hidden
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="app-modal-title"
                className={clsx(
                    "relative w-full rounded-2xl border border-black/10 bg-zinc-100 p-5 shadow-2xl",
                    "dark:border-sushiboss-ash/20 dark:bg-[#0f1612]",
                    maxWidthClass,
                    panelClassName
                )}
            >
                <div className="mb-3 flex items-start justify-between gap-3">
                    <h2
                        id="app-modal-title"
                        className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust sm:text-xl"
                    >
                        {title}
                    </h2>
                    {showCloseButton ? (
                        <button
                            type="button"
                            onClick={onClose}
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust dark:hover:bg-black/80"
                            aria-label={t.common.close}
                            title={t.common.closeEsc}
                        >
                            <X className="h-4 w-4" />
                        </button>
                    ) : null}
                </div>
                {children}
            </div>
        </div>,
        document.body
    )
}

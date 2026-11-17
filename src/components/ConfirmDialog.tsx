"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"

const dangerButtonClass =
    "inline-flex items-center justify-center px-4 h-10 rounded-xl border border-rose-500/60 text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-60 disabled:cursor-not-allowed"

type ConfirmDialogProps = {
    open: boolean
    onClose: () => void
    title: string
    message: string
    confirmLabel: string
    cancelLabel?: string
    onConfirm: () => void
    variant?: "danger" | "primary"
    disabled?: boolean
    zIndexClass?: string
}

export function ConfirmDialog({
    open,
    onClose,
    title,
    message,
    confirmLabel,
    cancelLabel,
    onConfirm,
    variant = "primary",
    disabled = false,
    zIndexClass = "z-[150]",
}: ConfirmDialogProps) {
    const t = useTranslation()
    const cancel = cancelLabel ?? t.common.cancel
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
            }
        }
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [open, onClose])

    if (!open || !mounted) return null

    return createPortal(
        <div className={clsx("fixed inset-0 flex items-center justify-center", zIndexClass)}>
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} aria-hidden />
            <div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                className="relative mx-4 w-full max-w-md rounded-2xl border border-black/10 bg-zinc-100 p-5 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]"
            >
                <div className="mb-3 flex items-start justify-between gap-3">
                    <h2
                        id="confirm-dialog-title"
                        className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust"
                    >
                        {title}
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={disabled}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 transition hover:bg-zinc-50 disabled:opacity-50 dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust dark:hover:bg-black/80"
                        aria-label={t.common.close}
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <p className="mb-5 text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash">{message}</p>
                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={disabled}
                        className="rounded-2xl border border-black/15 px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-black/[0.04] disabled:opacity-50 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust dark:hover:bg-white/[0.06]"
                    >
                        {cancel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={disabled}
                        className={clsx(
                            variant === "danger"
                                ? dangerButtonClass
                                : "btn-primary rounded-2xl px-4 py-2.5 text-sm disabled:opacity-60"
                        )}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    )
}

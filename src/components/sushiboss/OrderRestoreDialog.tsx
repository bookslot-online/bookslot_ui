"use client"

import { useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import { AlertTriangle, X } from "lucide-react"
import clsx from "clsx"
import { OptionSelect } from "@/components/ui/OptionSelect"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { shopFulfillmentLabel } from "@/lib/sushiboss/shopOrderLabels"
import {
    RESTORABLE_FULFILLMENT_STATUSES,
    type RestorableFulfillmentStatus,
} from "@/lib/sushiboss/shopOrderWorkflow"

type OrderRestoreDialogProps = {
    open: boolean
    onClose: () => void
    onConfirm: (status: RestorableFulfillmentStatus) => void
    defaultRestoreStatus?: string | null
    assignedCourierLogin?: string | null
    disabled?: boolean
}

function resolveDefaultRestoreStatus(raw?: string | null): RestorableFulfillmentStatus {
    if (raw && RESTORABLE_FULFILLMENT_STATUSES.includes(raw as RestorableFulfillmentStatus)) {
        return raw as RestorableFulfillmentStatus
    }
    return "NEW"
}

export function OrderRestoreDialog({
    open,
    onClose,
    onConfirm,
    defaultRestoreStatus,
    assignedCourierLogin,
    disabled = false,
}: OrderRestoreDialogProps) {
    const t = useTranslation()
    const [mounted, setMounted] = useState(false)
    const [restoreStatus, setRestoreStatus] = useState<RestorableFulfillmentStatus>(() =>
        resolveDefaultRestoreStatus(defaultRestoreStatus)
    )

    const restoreOptions = useMemo(() => {
        // Only allow restoring up to the stage the order had reached before cancellation
        // (NEW < PREPARING < READY_FOR_PICKUP < OUT_FOR_DELIVERY).
        const cutoff = RESTORABLE_FULFILLMENT_STATUSES.indexOf(resolveDefaultRestoreStatus(defaultRestoreStatus))
        const allowed = cutoff < 0 ? RESTORABLE_FULFILLMENT_STATUSES : RESTORABLE_FULFILLMENT_STATUSES.slice(0, cutoff + 1)
        return allowed.map((status) => ({
            id: status,
            label: shopFulfillmentLabel(status, t.profile),
        }))
    }, [t.profile, defaultRestoreStatus])

    const needsCourier = restoreStatus === "OUT_FOR_DELIVERY"
    const hasCourier = Boolean(assignedCourierLogin?.trim())
    const canConfirm = !needsCourier || hasCourier

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!open) return
        setRestoreStatus(resolveDefaultRestoreStatus(defaultRestoreStatus))
    }, [open, defaultRestoreStatus])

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
        <div className="fixed inset-0 z-[150] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="order-restore-dialog-title"
                className="relative mx-4 w-full max-w-md rounded-2xl border border-black/10 bg-zinc-100 p-5 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]"
            >
                <div className="mb-3 flex items-start justify-between gap-3">
                    <h2
                        id="order-restore-dialog-title"
                        className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust"
                    >
                        {t.venue.restoreCancellationDialogTitle}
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

                <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm leading-relaxed text-amber-900 dark:border-amber-400/25 dark:bg-amber-500/10 dark:text-amber-100">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden />
                    <p>{t.venue.restoreCancellationDialogDescription}</p>
                </div>

                <div className="mb-4 block text-sm">
                    <span className="mb-1.5 block font-medium text-zinc-800 dark:text-zinc-200">
                        {t.venue.restoreToStatusLabel}
                    </span>
                    <OptionSelect
                        options={restoreOptions}
                        value={restoreStatus}
                        disabled={disabled}
                        elevated
                        onChange={setRestoreStatus}
                    />
                    {needsCourier && !hasCourier ? (
                        <p className="mt-2 text-xs text-amber-700 dark:text-amber-300">
                            {t.venue.restoreCourierRequiredHint}
                        </p>
                    ) : null}
                </div>

                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={disabled}
                        className="rounded-2xl border border-black/15 px-4 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-black/[0.04] disabled:opacity-50 dark:border-sushiboss-ash/25 dark:text-sushiboss-dust dark:hover:bg-white/[0.06]"
                    >
                        {t.common.cancel}
                    </button>
                    <button
                        type="button"
                        disabled={disabled || !canConfirm}
                        onClick={() => onConfirm(restoreStatus)}
                        className={clsx(
                            "inline-flex items-center justify-center rounded-2xl border border-rose-500/60 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                        )}
                    >
                        {t.venue.restoreCancellationConfirm}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    )
}

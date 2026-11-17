"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { X } from "lucide-react"
import clsx from "clsx"
import { OptionSelect } from "@/components/ui/OptionSelect"
import { useTranslation } from "@/lib/i18n/useTranslation"
import type { ShopOrderCancellationReasonType } from "@/lib/sushiboss/shopOrderCancellation"

const CANCELLATION_REASON_TYPES: ShopOrderCancellationReasonType[] = [
    "CUSTOMER_REQUEST",
    "OUT_OF_STOCK",
    "ADDRESS_ISSUE",
    "PAYMENT_ISSUE",
    "DUPLICATE_ORDER",
    "OTHER",
]

type OrderCancelDialogProps = {
    open: boolean
    onClose: () => void
    onConfirm: (reasonType: ShopOrderCancellationReasonType, description: string, customerAtFault: boolean) => void
    disabled?: boolean
}

export function OrderCancelDialog({ open, onClose, onConfirm, disabled = false }: OrderCancelDialogProps) {
    const t = useTranslation()
    const [mounted, setMounted] = useState(false)
    const [reasonType, setReasonType] = useState<ShopOrderCancellationReasonType>("CUSTOMER_REQUEST")
    const [description, setDescription] = useState("")
    const [customerAtFault, setCustomerAtFault] = useState(false)
    const [showDescriptionError, setShowDescriptionError] = useState(false)

    const trimmedDescription = description.trim()
    const canConfirm = trimmedDescription.length > 0

    const reasonOptions = CANCELLATION_REASON_TYPES.map((type) => ({
        id: type,
        label: t.venue.cancelReasonLabels[type],
    }))

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        if (!open) return
        setReasonType("CUSTOMER_REQUEST")
        setDescription("")
        setCustomerAtFault(false)
        setShowDescriptionError(false)
    }, [open])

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
                aria-labelledby="order-cancel-dialog-title"
                className="relative mx-4 w-full max-w-md rounded-2xl border border-black/10 bg-zinc-100 p-5 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612]"
            >
                <div className="mb-3 flex items-start justify-between gap-3">
                    <h2
                        id="order-cancel-dialog-title"
                        className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust"
                    >
                        {t.venue.cancelOrderDialogTitle}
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

                <p className="mb-4 text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash">
                    {t.venue.cancelOrderDialogDescription}
                </p>

                <div className="mb-3 block text-sm">
                    <span className="mb-1.5 block font-medium text-zinc-800 dark:text-zinc-200">
                        {t.venue.cancelOrderReasonType}
                    </span>
                    <OptionSelect
                        options={reasonOptions}
                        value={reasonType}
                        disabled={disabled}
                        elevated
                        onChange={setReasonType}
                    />
                </div>

                <label className="mb-2 block text-sm">
                    <span className="mb-1.5 block font-medium text-zinc-800 dark:text-zinc-200">
                        {t.venue.cancelOrderReasonDescription} *
                    </span>
                    <textarea
                        className={clsx(
                            "min-h-[88px] w-full resize-y rounded-xl border bg-white/80 px-3 py-2 text-sm outline-none dark:bg-white/5",
                            showDescriptionError && !canConfirm
                                ? "border-rose-500/70 dark:border-rose-400/70"
                                : "border-black/10 dark:border-white/10"
                        )}
                        value={description}
                        disabled={disabled}
                        required
                        placeholder={t.venue.cancelOrderReasonDescriptionPlaceholder}
                        onChange={(e) => {
                            setDescription(e.target.value)
                            if (e.target.value.trim()) {
                                setShowDescriptionError(false)
                            }
                        }}
                    />
                </label>
                {showDescriptionError && !canConfirm ? (
                    <p className="mb-4 text-xs text-rose-600 dark:text-rose-400">
                        {t.venue.cancelOrderReasonDescriptionRequired}
                    </p>
                ) : (
                    <div className="mb-3" />
                )}

                <label className="mb-4 flex cursor-pointer items-start gap-2">
                    <input
                        type="checkbox"
                        checked={customerAtFault}
                        onChange={(e) => setCustomerAtFault(e.target.checked)}
                        disabled={disabled}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <span className="text-xs text-zinc-700 dark:text-zinc-300">
                        {t.venue.cancelOrderCustomerAtFault}
                    </span>
                </label>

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
                        onClick={() => {
                            if (!canConfirm) {
                                setShowDescriptionError(true)
                                return
                            }
                            onConfirm(reasonType, trimmedDescription, customerAtFault)
                        }}
                        className={clsx(
                            "inline-flex items-center justify-center rounded-2xl border border-rose-500/60 px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                        )}
                    >
                        {t.venue.cancelOrderConfirm}
                    </button>
                </div>
            </div>
        </div>,
        document.body
    )
}

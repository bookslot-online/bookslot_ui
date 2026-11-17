"use client"

import { useEffect, useState } from "react"
import clsx from "clsx"
import { Ban, ChevronDown, RotateCcw } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useClientMounted } from "@/lib/useClientMounted"
import type { ShopOrderCancellationReasonType } from "@/lib/sushiboss/shopOrderCancellation"

type VenueOrderCancellationCardProps = {
    orderId: string
    reasonType?: ShopOrderCancellationReasonType | null
    description?: string | null
    cancelledAt?: unknown
    cancelledByLogin?: string | null
    customerAtFault?: boolean
    formatDate: (raw: unknown) => string | null
    restoring?: boolean
    onRestoreClick: () => void
}

const fieldShellClass =
    "rounded-xl border border-rose-500/20 bg-rose-950/20 dark:border-rose-400/15 dark:bg-black/25"

export function VenueOrderCancellationCard({
    orderId,
    reasonType,
    description,
    cancelledAt,
    cancelledByLogin,
    customerAtFault = false,
    formatDate,
    restoring = false,
    onRestoreClick,
}: VenueOrderCancellationCardProps) {
    const t = useTranslation()
    const mounted = useClientMounted()
    const [descOpen, setDescOpen] = useState(false)

    useEffect(() => {
        setDescOpen(false)
    }, [orderId])

    const reasonLabel = reasonType ? t.venue.cancelReasonLabels[reasonType] : "—"
    const desc = description?.trim() ?? ""
    const cancelledBy = cancelledByLogin?.trim() ?? ""
    const cancelledAtLabel = mounted ? formatDate(cancelledAt) : null
    const metaParts = [
        cancelledAtLabel ? `${t.venue.cancellationAt}: ${cancelledAtLabel}` : null,
        cancelledBy ? `${t.venue.cancellationBy}: ${cancelledBy}` : null,
    ].filter(Boolean)

    if (!mounted) {
        return (
            <div
                className="overflow-hidden rounded-2xl border border-rose-500/20 bg-rose-500/[0.04] dark:border-rose-400/20"
                aria-hidden
            >
                <div className="h-[148px] animate-pulse bg-gradient-to-br from-rose-500/[0.05] to-transparent" />
            </div>
        )
    }

    return (
        <div
            className="overflow-hidden rounded-2xl border border-rose-500/25 bg-gradient-to-br from-rose-950/30 via-rose-950/10 to-transparent shadow-sm dark:border-rose-400/20 dark:from-rose-950/40"
            suppressHydrationWarning
        >
            <div className="flex items-start gap-3 px-4 py-3.5">
                <div
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-rose-500/30 bg-rose-500/15 text-rose-400"
                    aria-hidden
                >
                    <Ban className="h-[18px] w-[18px]" strokeWidth={2.25} />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-rose-100">{t.venue.cancellationDetails}</p>
                        {customerAtFault ? (
                            <span className="rounded-full border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-100">
                                {t.venue.cancellationCustomerAtFault}
                            </span>
                        ) : null}
                    </div>
                    {metaParts.length > 0 ? (
                        <p className="mt-1 text-xs leading-relaxed text-zinc-400">{metaParts.join(" · ")}</p>
                    ) : null}
                </div>
            </div>

            <div className="space-y-2.5 border-t border-rose-500/15 px-4 py-3.5">
                <div className={clsx("flex items-center justify-between gap-3 px-3 py-2.5", fieldShellClass)}>
                    <span className="text-xs font-semibold uppercase tracking-wide text-zinc-300">
                        {t.venue.cancelOrderReasonType}
                    </span>
                    <span className="text-right text-sm font-medium text-zinc-100">{reasonLabel}</span>
                </div>

                {desc ? (
                    <div className={clsx("overflow-hidden", fieldShellClass)}>
                        <button
                            type="button"
                            className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition hover:bg-rose-500/[0.08]"
                            aria-expanded={descOpen}
                            onClick={() => setDescOpen((open) => !open)}
                        >
                            <span className="text-xs font-semibold uppercase tracking-wide text-zinc-300">
                                {t.venue.cancelOrderReasonDescription}
                            </span>
                            <ChevronDown
                                className={clsx(
                                    "h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200",
                                    descOpen && "rotate-180"
                                )}
                                aria-hidden
                            />
                        </button>
                        <div
                            className={clsx(
                                "grid transition-[grid-template-rows] duration-200 ease-out",
                                descOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                            )}
                        >
                            <div className="overflow-hidden">
                                <p className="border-t border-rose-500/15 px-3 py-2.5 text-sm leading-relaxed text-zinc-200">
                                    {desc}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : null}

                <button
                    type="button"
                    disabled={restoring}
                    onClick={onRestoreClick}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-sm font-medium text-rose-200 transition hover:border-rose-400/60 hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RotateCcw className={clsx("h-4 w-4", restoring && "animate-spin")} aria-hidden />
                    {t.venue.restoreCancellation}
                </button>
            </div>
        </div>
    )
}

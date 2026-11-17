"use client"

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import clsx from "clsx"
import { ChevronLeft, ChevronRight, Copy, Loader2, Phone, X, ZoomIn } from "lucide-react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { showNotification } from "@/lib/ui/notifications"
import { SHOP_BRANCHES } from "@/lib/sushiboss/shopBranches"
import {
    fetchFeedbackScreenshotBlobUrl,
    type ShopCustomerFeedbackDTO,
    type ShopFeedbackCategory,
    type ShopFeedbackStatus,
} from "@/lib/sushiboss/shopFeedbackApi"

export function statusBadgeClass(status: ShopFeedbackStatus): string {
    switch (status) {
        case "OPEN":
            return "bg-rose-500/10 text-rose-600 dark:text-rose-300 border-rose-500/40 dark:border-rose-400/40"
        case "IN_PROGRESS":
            return "bg-rose-500/10 text-rose-600 border-rose-500/35 dark:text-rose-300 dark:border-rose-400/35"
        case "RESOLVED":
            return "bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300"
        case "DISMISSED":
            return "bg-rose-500/10 text-rose-600 border-rose-500/35 dark:text-rose-300 dark:border-rose-400/35"
        default:
            return "bg-zinc-500/15 text-zinc-700 dark:text-zinc-300 border-zinc-500/30"
    }
}

export function formatFeedbackWhen(value: string | null | undefined): string {
    if (!value) return ""
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return value
    return d.toLocaleString()
}

export function branchLabel(branchId: string | null | undefined): string {
    if (!branchId) return ""
    const branch = SHOP_BRANCHES[branchId as keyof typeof SHOP_BRANCHES]
    return branch?.name ?? branch?.addressShort ?? branchId
}

export function FeedbackFieldLabel({ children }: { children: ReactNode }) {
    return (
        <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">
            {children}
        </p>
    )
}

export function FeedbackField({
    label,
    children,
    className,
    valueClassName,
}: {
    label: string
    children: ReactNode
    className?: string
    valueClassName?: string
}) {
    return (
        <div className={clsx("min-w-0 space-y-1", className)}>
            <FeedbackFieldLabel>{label}</FeedbackFieldLabel>
            <div className={clsx("text-sm text-zinc-900 dark:text-zinc-100", valueClassName)}>{children}</div>
        </div>
    )
}

const contactLinkClass =
    "inline-flex items-center gap-1.5 font-medium text-zinc-900 underline decoration-zinc-400/60 underline-offset-2 transition hover:text-rose-700 hover:decoration-rose-500/70 dark:text-zinc-50 dark:decoration-zinc-500 dark:hover:text-rose-200 dark:hover:decoration-rose-300/80 break-all"

export function AuthorContactLines({
    item,
    className,
}: {
    item: ShopCustomerFeedbackDTO
    className?: string
}) {
    const t = useTranslation()
    if (!item.authorEmail && !item.authorPhone) {
        return null
    }
    return (
        <div className={clsx("grid gap-3", className ?? "sm:grid-cols-2")}>
            {item.authorEmail ? (
                <FeedbackField label={t.profile.emailAddress}>
                    <a href={`mailto:${item.authorEmail}`} className={contactLinkClass}>
                        {item.authorEmail}
                    </a>
                </FeedbackField>
            ) : null}
            {item.authorPhone ? (
                <FeedbackField label={t.profile.phoneNumber}>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-zinc-900 dark:text-zinc-50 break-all">
                            {item.authorPhone}
                        </span>
                        <a
                            href={`tel:${item.authorPhone.replace(/\s+/g, "")}`}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 px-2 py-0.5 text-xs text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                        >
                            <Phone size={12} />
                            {t.venue.quickCall}
                        </a>
                    </div>
                </FeedbackField>
            ) : null}
        </div>
    )
}

export function CustomerFeedbackStatusHint({ status }: { status: ShopFeedbackStatus }) {
    const t = useTranslation()
    const hint =
        status === "OPEN"
            ? t.profile.feedbackCustomerStatusOpen
            : status === "IN_PROGRESS"
              ? t.profile.feedbackCustomerStatusInProgress
              : status === "RESOLVED"
                ? t.profile.feedbackCustomerStatusResolved
                : status === "DISMISSED"
                  ? t.profile.feedbackCustomerStatusDismissed
                  : ""

    if (!hint) return null

    return (
        <p
            className={clsx(
                "mt-2 text-xs rounded-xl px-3 py-2 border",
                statusBadgeClass(status)
            )}
        >
            {hint}
        </p>
    )
}

function FeedbackScreenshotThumb({
    url,
    onOpen,
    sizeClassName = "w-20 h-20",
}: {
    url: string
    onOpen: (url: string) => void
    sizeClassName?: string
}) {
    const [blobUrl, setBlobUrl] = useState<string | null>(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        let active = true
        let created: string | null = null
        void fetchFeedbackScreenshotBlobUrl(url)
            .then(next => {
                if (!active) {
                    URL.revokeObjectURL(next)
                    return
                }
                created = next
                setBlobUrl(next)
            })
            .catch(() => {
                if (active) setFailed(true)
            })
        return () => {
            active = false
            if (created) URL.revokeObjectURL(created)
        }
    }, [url])

    if (failed) {
        return (
            <div
                className={clsx(
                    sizeClassName,
                    "rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 text-xs text-zinc-500 flex items-center justify-center p-2"
                )}
            >
                ?
            </div>
        )
    }

    if (!blobUrl) {
        return (
            <div
                className={clsx(
                    sizeClassName,
                    "rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 flex items-center justify-center"
                )}
            >
                <Loader2 className="w-5 h-5 animate-spin text-zinc-500" />
            </div>
        )
    }

    return (
        <button
            type="button"
            onClick={() => onOpen(url)}
            className="group relative block rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/40"
        >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={blobUrl}
                alt=""
                className={clsx(
                    sizeClassName,
                    "rounded-xl border border-black/10 dark:border-white/10 object-cover"
                )}
            />
            <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/0 group-hover:bg-black/35 transition">
                <ZoomIn className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition" />
            </span>
        </button>
    )
}

function FeedbackScreenshotLightbox({
    urls,
    initialUrl,
    onClose,
}: {
    urls: string[]
    initialUrl: string
    onClose: () => void
}) {
    const t = useTranslation()
    const [index, setIndex] = useState(() => Math.max(0, urls.indexOf(initialUrl)))
    const [blobUrl, setBlobUrl] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)

    const currentUrl = urls[index] ?? initialUrl

    useEffect(() => {
        let active = true
        let created: string | null = null
        setLoading(true)
        void fetchFeedbackScreenshotBlobUrl(currentUrl)
            .then(next => {
                if (!active) {
                    URL.revokeObjectURL(next)
                    return
                }
                created = next
                setBlobUrl(next)
                setLoading(false)
            })
            .catch(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
            if (created) URL.revokeObjectURL(created)
        }
    }, [currentUrl])

    const goPrev = useCallback(() => {
        setIndex(prev => (prev > 0 ? prev - 1 : urls.length - 1))
    }, [urls.length])

    const goNext = useCallback(() => {
        setIndex(prev => (prev < urls.length - 1 ? prev + 1 : 0))
    }, [urls.length])

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
            if (e.key === "ArrowLeft") goPrev()
            if (e.key === "ArrowRight") goNext()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [onClose, goPrev, goNext])

    return (
        <div
            className="absolute inset-0 z-30 flex flex-col items-center justify-center overflow-hidden rounded-[inherit] bg-zinc-950/95 p-3 sm:p-4"
            onClick={onClose}
            role="dialog"
            aria-modal="true"
        >
            <button
                type="button"
                className="absolute top-2 right-2 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                onClick={onClose}
                aria-label={t.common.close}
            >
                <X size={18} />
            </button>
            {urls.length > 1 ? (
                <>
                    <button
                        type="button"
                        className="absolute left-2 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                        onClick={e => {
                            e.stopPropagation()
                            goPrev()
                        }}
                        aria-label={t.profile.feedbackLightboxPrev}
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <button
                        type="button"
                        className="absolute right-2 z-10 rounded-full bg-black/50 p-2 text-white hover:bg-black/70 sm:right-12"
                        onClick={e => {
                            e.stopPropagation()
                            goNext()
                        }}
                        aria-label={t.profile.feedbackLightboxNext}
                    >
                        <ChevronRight size={20} />
                    </button>
                </>
            ) : null}
            <div
                className="relative flex min-h-0 w-full flex-1 flex-col items-center justify-center"
                onClick={e => e.stopPropagation()}
            >
                {loading ? (
                    <div className="flex h-40 w-full items-center justify-center">
                        <Loader2 className="w-7 h-7 animate-spin text-white" />
                    </div>
                ) : blobUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={blobUrl}
                        alt=""
                        className="max-h-full max-w-full rounded-xl object-contain"
                    />
                ) : (
                    <p className="text-white text-sm">{t.profile.feedbackScreenshotLoadFailed}</p>
                )}
                {urls.length > 1 ? (
                    <p className="mt-2 shrink-0 text-center text-xs text-white/80">
                        {index + 1} / {urls.length}
                    </p>
                ) : null}
            </div>
        </div>
    )
}

export function FeedbackScreenshotGallery({
    urls,
    label,
    thumbClassName = "w-20 h-20",
}: {
    urls: string[]
    label?: string
    thumbClassName?: string
}) {
    const rootRef = useRef<HTMLDivElement>(null)
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)
    const [cardEl, setCardEl] = useState<Element | null>(null)

    const openLightbox = (url: string) => {
        setCardEl(rootRef.current?.closest("[data-feedback-card]") ?? null)
        setLightboxUrl(url)
    }

    const closeLightbox = () => {
        setLightboxUrl(null)
        setCardEl(null)
    }

    if (!urls.length) return null

    return (
        <>
            <div ref={rootRef} className="space-y-2">
                {label ? <FeedbackFieldLabel>{label}</FeedbackFieldLabel> : null}
                <div className="flex flex-wrap gap-2.5">
                    {urls.map(url => (
                        <FeedbackScreenshotThumb
                            key={url}
                            url={url}
                            onOpen={openLightbox}
                            sizeClassName={thumbClassName}
                        />
                    ))}
                </div>
            </div>
            {lightboxUrl && cardEl
                ? createPortal(
                      <FeedbackScreenshotLightbox
                          urls={urls}
                          initialUrl={lightboxUrl}
                          onClose={closeLightbox}
                      />,
                      cardEl
                  )
                : null}
        </>
    )
}

export function FeedbackOrderRef({
    orderId,
    className,
}: {
    orderId: string
    className?: string
}) {
    const t = useTranslation()

    const copyId = async () => {
        try {
            await navigator.clipboard.writeText(orderId)
            showNotification(t.common.copied, "info")
        } catch {
            showNotification(t.profile.feedbackCopyOrderIdFailed, "error")
        }
    }

    return (
        <FeedbackField label={t.profile.feedbackOrderIdLabel} className={className}>
            <div className="flex flex-wrap items-center gap-2">
                <Link
                    href="/protected/account/orders"
                    className="font-mono text-sm font-medium text-zinc-900 underline decoration-zinc-400/60 underline-offset-2 hover:text-rose-700 hover:decoration-rose-500/70 dark:text-zinc-50 dark:decoration-zinc-500 dark:hover:text-rose-200 dark:hover:decoration-rose-300/80"
                >
                    {orderId.slice(0, 8)}…
                </Link>
                <button
                    type="button"
                    onClick={() => void copyId()}
                    className="inline-flex items-center gap-1 rounded-lg border border-black/10 dark:border-white/10 bg-black/[0.03] dark:bg-white/[0.06] px-2 py-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10"
                >
                    <Copy size={12} />
                    {t.profile.feedbackCopyOrderId}
                </button>
            </div>
        </FeedbackField>
    )
}

export function FeedbackMetaLines({
    item,
    showBranch = false,
    className,
}: {
    item: ShopCustomerFeedbackDTO
    showBranch?: boolean
    className?: string
}) {
    const t = useTranslation()
    return (
        <div className={clsx("grid gap-3", className ?? "sm:grid-cols-2 lg:grid-cols-3")}>
            <FeedbackField label={t.profile.feedbackSubmittedAt} valueClassName="text-zinc-600 dark:text-zinc-300">
                {formatFeedbackWhen(item.createdAt)}
            </FeedbackField>
            {showBranch && item.branchId ? (
                <FeedbackField label={t.profile.feedbackBranchLabel} valueClassName="text-zinc-600 dark:text-zinc-300">
                    {branchLabel(item.branchId)}
                </FeedbackField>
            ) : null}
            {item.updatedAt && item.updatedAt !== item.createdAt ? (
                <FeedbackField label={t.profile.feedbackUpdatedAt} valueClassName="text-zinc-600 dark:text-zinc-300">
                    {formatFeedbackWhen(item.updatedAt)}
                </FeedbackField>
            ) : null}
            {item.resolvedAt ? (
                <FeedbackField label={t.profile.feedbackResolvedAt} valueClassName="text-zinc-600 dark:text-zinc-300">
                    {formatFeedbackWhen(item.resolvedAt)}
                </FeedbackField>
            ) : null}
        </div>
    )
}

export function categoryLabelFromT(
    category: ShopFeedbackCategory,
    t: ReturnType<typeof useTranslation>
): string {
    switch (category) {
        case "WEBSITE":
            return t.profile.feedbackCategoryWebsite
        case "STAFF":
            return t.profile.feedbackCategoryStaff
        case "ORDER":
            return t.profile.feedbackCategoryOrder
        case "OTHER":
            return t.profile.feedbackCategoryOther
        default:
            return category
    }
}

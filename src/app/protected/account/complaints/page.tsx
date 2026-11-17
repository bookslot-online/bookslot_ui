"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import clsx from "clsx"
import { ChevronDown, Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { showNotification } from "@/lib/ui/notifications"
import { getFullAuthToken } from "@/lib/auth/authSession"
import { decodeJwtRoles, hasAnyRole } from "@/lib/auth/jwtRoles"
import {
    CustomerFeedbackStatusHint,
    FeedbackFieldLabel,
    FeedbackMetaLines,
    FeedbackOrderRef,
    FeedbackScreenshotGallery,
    formatFeedbackWhen,
    statusBadgeClass,
} from "@/components/sushiboss/ShopFeedbackShared"
import {
    listMyFeedback,
    type ShopCustomerFeedbackDTO,
    type ShopFeedbackCategory,
    type ShopFeedbackStatus,
    type ShopFeedbackStatusFilter,
} from "@/lib/sushiboss/shopFeedbackApi"
import { DatePicker } from "@/components/ui/DatePicker"
import {
    boundsForPreset,
    localYMD,
    type RangePreset,
} from "@/lib/sushiboss/shopAnalytics"

const FEEDBACK_DATE_PRESETS: RangePreset[] = ["today", "7d", "30d", "90d"]

function feedbackCreatedYmd(item: ShopCustomerFeedbackDTO): string | null {
    if (!item.createdAt) return null
    const d = new Date(item.createdAt)
    if (Number.isNaN(d.getTime())) return null
    return localYMD(d)
}

/** Open/in-progress stay visible outside the period so actionable tickets never hide. */
function matchesFeedbackPeriod(
    item: ShopCustomerFeedbackDTO,
    fromDate: string,
    toDate: string
): boolean {
    if (item.status === "OPEN" || item.status === "IN_PROGRESS") return true
    const ymd = feedbackCreatedYmd(item)
    if (!ymd) return true
    return ymd >= fromDate && ymd <= toDate
}

export default function AccountComplaintsPage() {
    const t = useTranslation()
    const a = t.analytics
    const router = useRouter()
    const [rolesResolved, setRolesResolved] = useState(false)
    const [isAdmin, setIsAdmin] = useState(false)
    const [allItems, setAllItems] = useState<ShopCustomerFeedbackDTO[]>([])
    const [loading, setLoading] = useState(true)
    const [expandedId, setExpandedId] = useState<string | null>(null)

    const initialRange = useMemo(() => boundsForPreset("30d"), [])
    const [fromDate, setFromDate] = useState(initialRange.from)
    const [toDate, setToDate] = useState(initialRange.to)
    const [activePreset, setActivePreset] = useState<RangePreset | null>("30d")
    const [statusFilter, setStatusFilter] = useState<ShopFeedbackStatusFilter>("ALL")

    const filterTabs: ShopFeedbackStatusFilter[] = ["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "DISMISSED"]

    const statusLabel = useCallback(
        (status: ShopFeedbackStatus) => {
            switch (status) {
                case "OPEN":
                    return t.profile.feedbackStatusOpen
                case "IN_PROGRESS":
                    return t.profile.feedbackStatusInProgress
                case "RESOLVED":
                    return t.profile.feedbackStatusResolved
                case "DISMISSED":
                    return t.profile.feedbackStatusDismissed
                default:
                    return status
            }
        },
        [t]
    )

    const categoryLabel = useCallback(
        (category: ShopFeedbackCategory) => {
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
        },
        [t]
    )

    const filterLabel = (filter: ShopFeedbackStatusFilter) => {
        if (filter === "ALL") return t.profile.feedbackAdminFilterAll
        return statusLabel(filter)
    }

    useEffect(() => {
        const sync = () => {
            const token = getFullAuthToken()
            if (!token) {
                setIsAdmin(false)
                setRolesResolved(true)
                return
            }
            const admin = hasAnyRole(decodeJwtRoles(token), ["ADMIN", "SUPERADMIN"])
            setIsAdmin(admin)
            setRolesResolved(true)
            if (admin) {
                router.replace("/protected/account/security/feedback")
            }
        }
        sync()
        window.addEventListener("auth:changed", sync)
        return () => window.removeEventListener("auth:changed", sync)
    }, [router])

    const load = useCallback(async () => {
        try {
            setLoading(true)
            const list = await listMyFeedback()
            setAllItems(list)
        } catch {
            showNotification(t.profile.feedbackAdminLoadFailed, "error")
        } finally {
            setLoading(false)
        }
    }, [t.profile.feedbackAdminLoadFailed])

    useEffect(() => {
        if (!rolesResolved || isAdmin) return
        void load()
    }, [rolesResolved, isAdmin, load])

    const periodItems = useMemo(
        () => allItems.filter(item => matchesFeedbackPeriod(item, fromDate, toDate)),
        [allItems, fromDate, toDate]
    )

    const statusCounts = useMemo(() => {
        const counts: Record<ShopFeedbackStatusFilter, number> = {
            ALL: periodItems.length,
            OPEN: 0,
            IN_PROGRESS: 0,
            RESOLVED: 0,
            DISMISSED: 0,
        }
        for (const item of periodItems) {
            counts[item.status] += 1
        }
        return counts
    }, [periodItems])

    const list = useMemo(() => {
        if (statusFilter === "ALL") return periodItems
        return periodItems.filter(item => item.status === statusFilter)
    }, [periodItems, statusFilter])

    const applyPreset = (preset: RangePreset) => {
        const bounds = boundsForPreset(preset)
        setActivePreset(preset)
        setFromDate(bounds.from)
        setToDate(bounds.to)
        setExpandedId(null)
    }

    const onFromChange = (value: string) => {
        setFromDate(value)
        setActivePreset(null)
        setExpandedId(null)
    }

    const onToChange = (value: string) => {
        setToDate(value)
        setActivePreset(null)
        setExpandedId(null)
    }

    if (!rolesResolved || isAdmin) {
        return (
            <section className="relative glass no-glass-hover p-4 sm:p-6 shadow-none">
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                </div>
            </section>
        )
    }

    return (
        <section className="relative glass no-glass-hover p-4 sm:p-6 shadow-none">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                {t.profile.feedbackMyReports}
            </h2>

            <div className="mt-4 flex flex-wrap items-end gap-3">
                <div className="flex flex-wrap items-center gap-2">
                    {FEEDBACK_DATE_PRESETS.map(preset => (
                        <button
                            key={preset}
                            type="button"
                            onClick={() => applyPreset(preset)}
                            className={clsx(
                                "h-9 rounded-lg border px-3 text-sm transition",
                                activePreset === preset
                                    ? "border-rose-500/45 bg-rose-500/10 dark:border-rose-400/40 dark:bg-rose-500/15"
                                    : "border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                            )}
                        >
                            {preset === "today"
                                ? a.presetToday
                                : preset === "7d"
                                  ? a.preset7d
                                  : preset === "30d"
                                    ? a.preset30d
                                    : a.preset90d}
                        </button>
                    ))}
                </div>
                <span className="mx-1 hidden h-6 w-px bg-black/10 sm:block dark:bg-white/10" aria-hidden />
                <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:items-end sm:gap-3">
                    <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500 sm:flex-row sm:items-center sm:gap-2 dark:text-zinc-400">
                        <span className="whitespace-nowrap">{a.rangeFrom}</span>
                        <div className="min-w-0 sm:w-[10rem]">
                            <DatePicker
                                value={fromDate}
                                onChange={onFromChange}
                                placeholder={a.rangeFrom}
                                max={toDate || undefined}
                            />
                        </div>
                    </label>
                    <label className="flex min-w-0 flex-col gap-1 text-xs text-zinc-500 sm:flex-row sm:items-center sm:gap-2 dark:text-zinc-400">
                        <span className="whitespace-nowrap">{a.rangeTo}</span>
                        <div className="min-w-0 sm:w-[10rem]">
                            <DatePicker
                                value={toDate}
                                onChange={onToChange}
                                placeholder={a.rangeTo}
                                min={fromDate || undefined}
                            />
                        </div>
                    </label>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
                {filterTabs.map(filter => {
                    const count = statusCounts[filter]
                    return (
                        <button
                            key={filter}
                            type="button"
                            onClick={() => {
                                setExpandedId(null)
                                setStatusFilter(filter)
                            }}
                            className={clsx(
                                "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium border transition",
                                statusFilter === filter
                                    ? "bg-white/80 dark:bg-white/10 backdrop-blur border-black/10 dark:border-white/10 shadow-sm text-zinc-900 dark:text-zinc-100"
                                    : "border-black/10 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-rose-500/45 hover:bg-rose-500/10 hover:text-rose-950 dark:hover:border-rose-400/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-100"
                            )}
                        >
                            {filterLabel(filter)}
                            {count > 0 ? (
                                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-black/10 px-1 text-[10px] font-semibold leading-none text-zinc-600 dark:bg-white/15 dark:text-zinc-300">
                                    {count}
                                </span>
                            ) : null}
                        </button>
                    )
                })}
            </div>

            {loading ? (
                <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{t.common.loading}</p>
            ) : list.length === 0 ? (
                <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{t.profile.feedbackMyReportsEmpty}</p>
            ) : (
                <div className="mt-4 max-h-[min(80vh,44rem)] space-y-3 overflow-y-auto overscroll-y-contain pe-1">
                    {list.map(item => {
                        const expanded = expandedId === item.id
                        const headline =
                            item.subject?.trim() ||
                            item.message.trim().split(/\n/)[0]?.slice(0, 120) ||
                            categoryLabel(item.category)
                        const metaBits = [
                            categoryLabel(item.category),
                            formatFeedbackWhen(item.createdAt) || null,
                        ].filter(Boolean)

                        return (
                            <article
                                key={item.id}
                                data-feedback-card
                                className={clsx(
                                    "relative overflow-hidden rounded-2xl border transition",
                                    expanded
                                        ? "border-rose-500/25 dark:border-rose-400/25 bg-white/85 dark:bg-white/[0.08] shadow-sm"
                                        : "border-black/10 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
                                )}
                            >
                                <button
                                    type="button"
                                    className="w-full text-left p-4 sm:p-5"
                                    onClick={() => setExpandedId(expanded ? null : item.id)}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 flex-1">
                                            <h3 className="text-base sm:text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-50">
                                                {headline}
                                            </h3>
                                            <p className="mt-1.5 text-xs sm:text-sm text-zinc-500 dark:text-zinc-400">
                                                {metaBits.join(" · ")}
                                            </p>
                                            {!expanded ? (
                                                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 line-clamp-2">
                                                    {item.message}
                                                </p>
                                            ) : null}
                                            {!expanded && item.screenshotUrls.length > 0 ? (
                                                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                                                    {item.screenshotUrls.length}{" "}
                                                    {t.profile.feedbackScreenshotsLabel.toLowerCase()}
                                                    {item.orderId ? " · " : ""}
                                                    {item.orderId ? t.profile.feedbackOrderIdLabel : ""}
                                                </p>
                                            ) : null}
                                        </div>
                                        <div className="flex flex-col items-end gap-2 shrink-0 pt-0.5">
                                            <span
                                                className={clsx(
                                                    "text-xs font-medium px-2.5 py-1 rounded-full border",
                                                    statusBadgeClass(item.status)
                                                )}
                                            >
                                                {statusLabel(item.status)}
                                            </span>
                                            <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                                                {expanded
                                                    ? t.profile.feedbackCollapse
                                                    : t.profile.feedbackViewDetails}
                                                <ChevronDown
                                                    size={14}
                                                    className={clsx("transition", expanded && "rotate-180")}
                                                />
                                            </span>
                                        </div>
                                    </div>
                                </button>

                                {expanded ? (
                                    <div className="border-t border-black/10 dark:border-white/10 px-4 pb-4 sm:px-5 sm:pb-5 pt-4 space-y-4">
                                        <CustomerFeedbackStatusHint status={item.status} />
                                        <div className="space-y-2">
                                            <FeedbackFieldLabel>
                                                {t.profile.feedbackMessageLabel}
                                            </FeedbackFieldLabel>
                                            <div className="whitespace-pre-wrap rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] px-4 py-3.5 text-[15px] leading-relaxed text-zinc-900 dark:text-zinc-50">
                                                {item.message}
                                            </div>
                                        </div>
                                        {item.orderId ? <FeedbackOrderRef orderId={item.orderId} /> : null}
                                        <FeedbackScreenshotGallery
                                            urls={item.screenshotUrls}
                                            label={t.profile.feedbackScreenshotsLabel}
                                            thumbClassName="w-28 h-28 sm:w-32 sm:h-32"
                                        />
                                        <FeedbackMetaLines
                                            item={item}
                                            className="sm:grid-cols-2 lg:grid-cols-3"
                                        />
                                    </div>
                                ) : null}
                            </article>
                        )
                    })}
                </div>
            )}
        </section>
    )
}

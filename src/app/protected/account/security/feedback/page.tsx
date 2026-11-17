"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import clsx from "clsx"
import { ChevronDown, ImagePlus, Loader2, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { showNotification } from "@/lib/ui/notifications"
import { OptionSelect } from "@/components/ui/OptionSelect"
import { fetchJSON, ApiRequestError } from "@/lib/api"
import { getFullAuthToken } from "@/lib/auth/authSession"
import { decodeJwtRoles, hasAnyRole } from "@/lib/auth/jwtRoles"
import { readStoredShopBranchId, readStoredShopCityId } from "@/lib/sushiboss/useShopCity"
import {
    AuthorContactLines,
    branchLabel,
    FeedbackField,
    FeedbackFieldLabel,
    FeedbackMetaLines,
    FeedbackOrderRef,
    FeedbackScreenshotGallery,
    formatFeedbackWhen,
    statusBadgeClass,
} from "@/components/sushiboss/ShopFeedbackShared"
import {
    createCustomerFeedback,
    listAdminFeedback,
    updateAdminFeedback,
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
import {
    FEEDBACK_MAX_SCREENSHOTS,
    FEEDBACK_SCREENSHOT_ACCEPT,
    validateFeedbackScreenshotFile,
} from "@/lib/sushiboss/feedbackScreenshots"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

const FEEDBACK_DATE_PRESETS: RangePreset[] = ["today", "7d", "30d", "90d"]
const FEEDBACK_MESSAGE_MIN_LENGTH = 20
const FEEDBACK_SUBJECT_MIN_LENGTH = 3

function RequiredMark() {
    return (
        <span className="text-rose-500" aria-hidden>
            {" "}
            *
        </span>
    )
}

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

type OrderOption = { id: string; label: string }

type PendingScreenshot = {
    id: string
    file: File
    previewUrl: string
}

export default function AccountSecurityFeedbackPage() {
    const t = useTranslation()

    const categoryOptions = useMemo(
        () => [
            { id: "WEBSITE" as ShopFeedbackCategory, label: t.profile.feedbackCategoryWebsite },
            { id: "STAFF" as ShopFeedbackCategory, label: t.profile.feedbackCategoryStaff },
            { id: "ORDER" as ShopFeedbackCategory, label: t.profile.feedbackCategoryOrder },
            { id: "OTHER" as ShopFeedbackCategory, label: t.profile.feedbackCategoryOther },
        ],
        [t]
    )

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

    const [isAdmin, setIsAdmin] = useState(false)
    const [rolesResolved, setRolesResolved] = useState(false)

    useEffect(() => {
        const sync = () => {
            const token = getFullAuthToken()
            if (!token) {
                setIsAdmin(false)
                setRolesResolved(true)
                return
            }
            setIsAdmin(hasAnyRole(decodeJwtRoles(token), ["ADMIN", "SUPERADMIN"]))
            setRolesResolved(true)
        }
        sync()
        window.addEventListener("auth:changed", sync)
        return () => window.removeEventListener("auth:changed", sync)
    }, [])

    if (!rolesResolved) {
        return (
            <div className="space-y-6">
                <section className="relative glass no-glass-hover p-4 sm:p-6 shadow-none">
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
                    </div>
                </section>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {isAdmin ? (
                <AdminFeedbackPanel
                    t={t}
                    statusLabel={statusLabel}
                    categoryLabel={categoryLabel}
                />
            ) : (
                <UserFeedbackSection t={t} categoryOptions={categoryOptions} />
            )}
        </div>
    )
}

function UserFeedbackSection({
    t,
    categoryOptions,
}: {
    t: ReturnType<typeof useTranslation>
    categoryOptions: { id: ShopFeedbackCategory; label: string }[]
}) {
    const router = useRouter()
    const [category, setCategory] = useState<ShopFeedbackCategory>("WEBSITE")
    const [subject, setSubject] = useState("")
    const [message, setMessage] = useState("")
    const [orderId, setOrderId] = useState("")
    const [orders, setOrders] = useState<OrderOption[]>([])
    const [screenshots, setScreenshots] = useState<PendingScreenshot[]>([])
    const [screenshotError, setScreenshotError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [attemptedSubmit, setAttemptedSubmit] = useState(false)
    const fileInputRef = useRef<HTMLInputElement | null>(null)

    const trimmedSubject = subject.trim()
    const trimmedMessage = message.trim()
    const subjectValid = trimmedSubject.length >= FEEDBACK_SUBJECT_MIN_LENGTH
    const messageValid = trimmedMessage.length >= FEEDBACK_MESSAGE_MIN_LENGTH
    const subjectError = attemptedSubmit && !subjectValid
    const messageError = attemptedSubmit && !messageValid
    const messageTooShortHint = t.profile.feedbackMessageTooShort.replace(
        "{min}",
        String(FEEDBACK_MESSAGE_MIN_LENGTH)
    )

    useEffect(() => {
        void (async () => {
            try {
                const list = await fetchJSON<Array<{ id: string; createdAt?: string; totalCents?: number }>>(
                    `${API_BASE}/api/v1/shop/orders/me`,
                    {},
                    true
                )
                setOrders(
                    list.slice(0, 20).map(o => ({
                        id: o.id,
                        label: `${o.id.slice(0, 8)}… · ${formatFeedbackWhen(o.createdAt ?? null)}`,
                    }))
                )
            } catch {
                setOrders([])
            }
        })()
    }, [])

    const addScreenshots = async (files: FileList | File[]) => {
        const fileArray = Array.from(files)
        if (!fileArray.length) return

        const remaining = FEEDBACK_MAX_SCREENSHOTS - screenshots.length
        if (remaining <= 0) {
            const msg = t.profile.feedbackScreenshotsLimitReached
            setScreenshotError(msg)
            showNotification(msg, "error")
            return
        }

        const next: PendingScreenshot[] = []
        const issues: string[] = []

        for (const file of fileArray) {
            if (next.length >= remaining) {
                issues.push(t.profile.feedbackScreenshotsLimitReached)
                break
            }

            const issue = validateFeedbackScreenshotFile(file)
            if (issue === "invalid_format") {
                issues.push(t.profile.feedbackScreenshotsInvalidFormat)
                continue
            }
            if (issue === "too_large") {
                issues.push(t.profile.feedbackScreenshotsTooLarge)
                continue
            }

            next.push({
                id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
                file,
                previewUrl: URL.createObjectURL(file),
            })
        }

        if (issues.length) {
            const msg = issues[0]
            setScreenshotError(msg)
            showNotification(msg, "error")
        } else {
            setScreenshotError(null)
        }

        if (next.length) {
            setScreenshots(prev => [...prev, ...next].slice(0, FEEDBACK_MAX_SCREENSHOTS))
        }
    }

    const removeScreenshot = (id: string) => {
        setScreenshots(prev => {
            const target = prev.find(s => s.id === id)
            if (target) URL.revokeObjectURL(target.previewUrl)
            return prev.filter(s => s.id !== id)
        })
        setScreenshotError(null)
    }

    useEffect(() => {
        return () => {
            screenshots.forEach(s => URL.revokeObjectURL(s.previewUrl))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps -- revoke only on unmount
    }, [])

    const handleSubmit = async () => {
        setAttemptedSubmit(true)
        const nextSubject = subject.trim()
        const nextMessage = message.trim()
        if (nextSubject.length < FEEDBACK_SUBJECT_MIN_LENGTH || nextMessage.length < FEEDBACK_MESSAGE_MIN_LENGTH) {
            showNotification(
                nextMessage.length > 0 && nextMessage.length < FEEDBACK_MESSAGE_MIN_LENGTH
                    ? t.profile.feedbackMessageTooShort.replace(
                          "{min}",
                          String(FEEDBACK_MESSAGE_MIN_LENGTH)
                      )
                    : t.common.requiredFields,
                "error"
            )
            return
        }

        setSubmitting(true)
        try {
            await createCustomerFeedback({
                category,
                subject: nextSubject,
                message: nextMessage,
                orderId: orderId.trim() || undefined,
                cityId: readStoredShopCityId(),
                branchId: readStoredShopBranchId(),
                screenshots: screenshots.map(s => s.file),
            })
            showNotification(t.profile.feedbackSubmitSuccess, "info")
            setSubject("")
            setMessage("")
            setOrderId("")
            setScreenshots(prev => {
                prev.forEach(s => URL.revokeObjectURL(s.previewUrl))
                return []
            })
            setScreenshotError(null)
            setAttemptedSubmit(false)
            router.push("/protected/account/complaints")
        } catch (e) {
            const msg =
                e instanceof ApiRequestError && e.message.trim()
                    ? e.message
                    : t.profile.feedbackSubmitFailed
            showNotification(msg, "error")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <>
            <section className="relative glass no-glass-hover p-4 sm:p-6 shadow-none">
                <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                    {t.profile.feedbackTitle}
                </h2>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2 max-w-3xl">
                    {t.profile.feedbackDescription}
                </p>

                <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                            {t.profile.feedbackCategoryLabel}
                            <RequiredMark />
                        </label>
                        <OptionSelect
                            value={category}
                            onChange={setCategory}
                            options={categoryOptions}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                            {t.profile.feedbackOrderLabel}
                            <span className="text-zinc-500 dark:text-zinc-400 font-normal">
                                {" "}
                                ({t.profile.feedbackOrderOptional})
                            </span>
                        </label>
                        <OptionSelect
                            value={orderId}
                            onChange={setOrderId}
                            options={[
                                { id: "", label: t.profile.feedbackOrderPlaceholder },
                                ...orders.map(o => ({ id: o.id, label: o.label })),
                            ]}
                        />
                    </div>
                </div>

                <div className="mt-4">
                    <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100 mb-1">
                        {t.profile.feedbackSubjectLabel}
                        <RequiredMark />
                    </label>
                    <input
                        type="text"
                        value={subject}
                        onChange={e => setSubject(e.target.value)}
                        placeholder={t.profile.feedbackSubjectPlaceholder}
                        aria-invalid={subjectError}
                        aria-required
                        className={clsx(
                            "w-full h-11 px-3 rounded-2xl border bg-white/90 dark:bg-white/5 backdrop-blur text-zinc-900 dark:text-zinc-100 shadow-md focus:outline-none focus:ring-2",
                            subjectError
                                ? "border-rose-500/60 focus:ring-rose-500/40"
                                : "border-black/10 dark:border-white/10 focus:ring-rose-500/40"
                        )}
                        maxLength={120}
                    />
                    {subjectError ? (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{t.common.requiredFields}</p>
                    ) : null}
                </div>

                <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between gap-2">
                        <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {t.profile.feedbackMessageLabel}
                            <RequiredMark />
                        </label>
                        <span
                            className={clsx(
                                "text-xs tabular-nums",
                                messageError
                                    ? "text-rose-600 dark:text-rose-400"
                                    : "text-zinc-500 dark:text-zinc-400"
                            )}
                        >
                            {trimmedMessage.length}/{FEEDBACK_MESSAGE_MIN_LENGTH}
                        </span>
                    </div>
                    <textarea
                        value={message}
                        onChange={e => setMessage(e.target.value)}
                        placeholder={t.profile.feedbackMessagePlaceholder}
                        rows={5}
                        maxLength={4000}
                        aria-invalid={messageError}
                        aria-required
                        className={clsx(
                            "w-full px-3 py-2 rounded-2xl border bg-white/90 dark:bg-white/5 backdrop-blur text-zinc-900 dark:text-zinc-100 resize-y min-h-[120px] shadow-md focus:outline-none focus:ring-2",
                            messageError
                                ? "border-rose-500/60 focus:ring-rose-500/40"
                                : "border-black/10 dark:border-white/10 focus:ring-rose-500/40"
                        )}
                    />
                    {messageError ? (
                        <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{messageTooShortHint}</p>
                    ) : (
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{messageTooShortHint}</p>
                    )}
                </div>

                <div className="mt-4">
                    <div className="flex items-center justify-between gap-2">
                        <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
                            {t.profile.feedbackScreenshotsLabel}
                        </label>
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            {screenshots.length}/{FEEDBACK_MAX_SCREENSHOTS}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{t.profile.feedbackScreenshotsHint}</p>
                    {screenshotError ? (
                        <p className="text-xs text-rose-600 dark:text-rose-400 mt-1">{screenshotError}</p>
                    ) : null}

                    <div className="mt-3 flex flex-wrap gap-2">
                        {screenshots.map(s => (
                            <div key={s.id} className="relative group">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={s.previewUrl}
                                    alt=""
                                    className="w-20 h-20 rounded-xl border border-black/10 dark:border-white/10 object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeScreenshot(s.id)}
                                    className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-rose-600 text-white flex items-center justify-center shadow"
                                    aria-label={t.profile.feedbackScreenshotsRemove}
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        ))}
                        {screenshots.length < FEEDBACK_MAX_SCREENSHOTS ? (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="w-20 h-20 rounded-xl border border-dashed border-black/15 dark:border-white/15 flex flex-col items-center justify-center gap-1 text-zinc-600 dark:text-zinc-400 hover:bg-black/5 dark:hover:bg-white/10 transition"
                            >
                                <ImagePlus size={18} />
                                <span className="text-[10px] font-medium">{t.profile.feedbackScreenshotsAdd}</span>
                            </button>
                        ) : null}
                    </div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept={FEEDBACK_SCREENSHOT_ACCEPT}
                        multiple
                        className="hidden"
                        onChange={e => {
                            const files = e.target.files
                            if (files) void addScreenshots(files)
                            e.target.value = ""
                        }}
                    />
                </div>

                <div className="mt-6">
                    <button
                        type="button"
                        className="btn-primary h-11 px-5 rounded-xl inline-flex items-center gap-2"
                        onClick={() => void handleSubmit()}
                        disabled={submitting}
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                {t.profile.feedbackSubmitting}
                            </>
                        ) : (
                            t.profile.feedbackSubmit
                        )}
                    </button>
                </div>
            </section>
        </>
    )
}

function AdminFeedbackPanel({
    t,
    statusLabel,
    categoryLabel,
}: {
    t: ReturnType<typeof useTranslation>
    statusLabel: (status: ShopFeedbackStatus) => string
    categoryLabel: (category: ShopFeedbackCategory) => string
}) {
    const a = t.analytics
    const initialRange = useMemo(() => boundsForPreset("30d"), [])
    const [fromDate, setFromDate] = useState(initialRange.from)
    const [toDate, setToDate] = useState(initialRange.to)
    const [activePreset, setActivePreset] = useState<RangePreset | null>("30d")

    const [statusFilter, setStatusFilter] = useState<ShopFeedbackStatusFilter>("OPEN")
    const [allItems, setAllItems] = useState<ShopCustomerFeedbackDTO[]>([])
    const [loading, setLoading] = useState(true)
    const [expandedId, setExpandedId] = useState<string | null>(null)
    const [notesDraft, setNotesDraft] = useState<Record<string, string>>({})
    const [updatingId, setUpdatingId] = useState<string | null>(null)

    const filterTabs: ShopFeedbackStatusFilter[] = ["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "DISMISSED"]

    const filterLabel = (filter: ShopFeedbackStatusFilter) => {
        if (filter === "ALL") return t.profile.feedbackAdminFilterAll
        return statusLabel(filter)
    }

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

    const items = useMemo(() => {
        if (statusFilter === "ALL") return periodItems
        return periodItems.filter(item => item.status === statusFilter)
    }, [periodItems, statusFilter])

    const load = useCallback(async () => {
        try {
            setLoading(true)
            const list = await listAdminFeedback("ALL")
            setAllItems(list)
        } catch {
            showNotification(t.profile.feedbackAdminLoadFailed, "error")
        } finally {
            setLoading(false)
        }
    }, [t.profile.feedbackAdminLoadFailed])

    useEffect(() => {
        void load()
    }, [load])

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

    const patchItem = async (
        id: string,
        status: ShopFeedbackStatus,
        successMessage?: string
    ) => {
        setUpdatingId(id)
        try {
            const updated = await updateAdminFeedback(id, {
                status,
                staffNotes: notesDraft[id] ?? undefined,
            })
            setAllItems(prev => prev.map(item => (item.id === id ? updated : item)))
            setNotesDraft(prev => ({ ...prev, [id]: updated.staffNotes ?? "" }))
            if (successMessage) {
                showNotification(successMessage, "info")
            }
            if (statusFilter !== "ALL" && updated.status !== statusFilter) {
                setExpandedId(prev => (prev === id ? null : prev))
            }
        } catch {
            showNotification(t.profile.feedbackAdminUpdateFailed, "error")
        } finally {
            setUpdatingId(null)
        }
    }

    const updateStatus = (id: string, status: ShopFeedbackStatus) =>
        patchItem(id, status, t.profile.feedbackAdminUpdateSuccess)

    const saveNotes = (id: string, currentStatus: ShopFeedbackStatus) =>
        patchItem(id, currentStatus, t.profile.feedbackAdminNotesSaved)

    const primaryStatus = (status: ShopFeedbackStatus): ShopFeedbackStatus | null => {
        if (status === "OPEN") return "IN_PROGRESS"
        if (status === "IN_PROGRESS") return "RESOLVED"
        return null
    }

    return (
        <section className="relative glass no-glass-hover p-4 sm:p-6 shadow-none">
            <h2 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
                {t.profile.feedbackAdminTitle}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-2">{t.profile.feedbackAdminDescription}</p>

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
                                <span
                                    className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-black/10 px-1 text-[10px] font-semibold leading-none text-zinc-600 dark:bg-white/15 dark:text-zinc-300"
                                >
                                    {count}
                                </span>
                            ) : null}
                        </button>
                    )
                })}
            </div>

            {loading ? (
                <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{t.common.loading}</p>
            ) : items.length === 0 ? (
                <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{t.profile.feedbackAdminEmpty}</p>
            ) : (
                <div className="mt-4 max-h-[min(80vh,44rem)] space-y-3 overflow-y-auto overscroll-y-contain pe-1">
                    {items.map(item => {
                        const expanded = expandedId === item.id
                        const primary = primaryStatus(item.status)
                        const headline =
                            item.subject?.trim() ||
                            item.message.trim().split(/\n/)[0]?.slice(0, 120) ||
                            item.authorName ||
                            item.authorLogin
                        const metaBits = [
                            categoryLabel(item.category),
                            item.branchId ? branchLabel(item.branchId) : null,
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
                                                <span className="font-medium text-zinc-700 dark:text-zinc-200">
                                                    {item.authorName || item.authorLogin}
                                                </span>
                                                {metaBits.length > 0 ? (
                                                    <span className="text-zinc-400 dark:text-zinc-500"> · </span>
                                                ) : null}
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
                                    <div className="border-t border-black/10 dark:border-white/10 px-4 pb-4 sm:px-5 sm:pb-5">
                                        <div className="pt-4 grid gap-5 lg:grid-cols-[minmax(240px,300px)_minmax(0,1fr)] lg:gap-6">
                                            <aside className="space-y-4 rounded-xl border border-black/8 dark:border-white/10 bg-black/[0.025] dark:bg-black/20 p-3.5 sm:p-4">
                                                <FeedbackField label={t.profile.feedbackAuthorLabel}>
                                                    <p className="text-base font-semibold text-zinc-900 dark:text-zinc-50">
                                                        {item.authorName || item.authorLogin}
                                                    </p>
                                                    {item.authorName ? (
                                                        <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
                                                            {item.authorLogin}
                                                        </p>
                                                    ) : null}
                                                </FeedbackField>
                                                <AuthorContactLines item={item} className="grid-cols-1" />
                                                {item.orderId ? <FeedbackOrderRef orderId={item.orderId} /> : null}
                                                <FeedbackMetaLines
                                                    item={item}
                                                    showBranch
                                                    className="grid-cols-1"
                                                />
                                            </aside>

                                            <div className="min-w-0 flex flex-col gap-4">
                                                <div className="space-y-2">
                                                    <FeedbackFieldLabel>
                                                        {t.profile.feedbackMessageLabel}
                                                    </FeedbackFieldLabel>
                                                    <div className="whitespace-pre-wrap rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] px-4 py-3.5 text-[15px] leading-relaxed text-zinc-900 dark:text-zinc-50">
                                                        {item.message}
                                                    </div>
                                                </div>

                                                <FeedbackScreenshotGallery
                                                    urls={item.screenshotUrls}
                                                    label={t.profile.feedbackScreenshotsLabel}
                                                    thumbClassName="w-28 h-28 sm:w-32 sm:h-32"
                                                />

                                                {item.status === "RESOLVED" || item.status === "DISMISSED" ? (
                                                    <div className="rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-black/15 p-3.5">
                                                        <FeedbackField label={t.profile.feedbackAdminNotesLabel}>
                                                            <textarea
                                                                value={notesDraft[item.id] ?? item.staffNotes ?? ""}
                                                                onChange={e =>
                                                                    setNotesDraft(prev => ({
                                                                        ...prev,
                                                                        [item.id]: e.target.value,
                                                                    }))
                                                                }
                                                                placeholder={t.profile.feedbackAdminNotesPlaceholder}
                                                                rows={3}
                                                                className="mt-1 w-full px-3 py-2 rounded-xl border border-black/10 dark:border-white/10 bg-white/80 dark:bg-white/5 text-zinc-900 dark:text-zinc-100 resize-y"
                                                            />
                                                        </FeedbackField>
                                                        <button
                                                            type="button"
                                                            className="mt-2.5 h-9 px-3 rounded-xl border border-black/10 dark:border-white/10 text-sm font-medium text-zinc-800 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
                                                            disabled={updatingId === item.id}
                                                            onClick={() => void saveNotes(item.id, item.status)}
                                                        >
                                                            {t.profile.feedbackAdminSaveNotes}
                                                        </button>
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>

                                        {item.status === "OPEN" || item.status === "IN_PROGRESS" ? (
                                            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
                                                {item.status !== "IN_PROGRESS" ? (
                                                    <button
                                                        type="button"
                                                        className={clsx(
                                                            "h-10 px-4 rounded-xl text-sm font-medium border transition",
                                                            primary === "IN_PROGRESS"
                                                                ? "btn-primary border-transparent"
                                                                : "border-black/10 dark:border-white/10 text-zinc-800 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10"
                                                        )}
                                                        disabled={updatingId === item.id}
                                                        onClick={() => void updateStatus(item.id, "IN_PROGRESS")}
                                                    >
                                                        {t.profile.feedbackAdminMarkInProgress}
                                                    </button>
                                                ) : null}
                                                <button
                                                    type="button"
                                                    className="h-10 px-4 rounded-xl border border-rose-500/50 text-sm font-medium text-rose-600 transition hover:bg-rose-600 hover:text-white disabled:opacity-60 dark:text-rose-400 dark:hover:bg-rose-600 dark:hover:text-white"
                                                    disabled={updatingId === item.id}
                                                    onClick={() => void updateStatus(item.id, "DISMISSED")}
                                                >
                                                    {t.profile.feedbackAdminMarkDismissed}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="h-10 px-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-sm font-medium text-emerald-700 transition hover:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
                                                    disabled={updatingId === item.id}
                                                    onClick={() => void updateStatus(item.id, "RESOLVED")}
                                                >
                                                    {t.profile.feedbackAdminMarkResolved}
                                                </button>
                                            </div>
                                        ) : null}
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

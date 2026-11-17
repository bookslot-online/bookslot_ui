"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Plus, Copy, Check, Pencil, Trash2 } from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { AppModal } from "@/components/AppModal"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import { OptionSelect } from "@/components/ui/OptionSelect"
import { LuxuryCheckbox } from "@/components/ui/LuxuryCheckbox"
import { DatePicker } from "@/components/ui/DatePicker"
import {
    createPromoCode,
    deletePromoCode,
    listPromoCodes,
    updatePromoCode,
    type ShopPromoCodeDTO,
} from "@/lib/sushiboss/shopPromoCodeAdmin"
import type { ShopPromoDiscountType } from "@/lib/sushiboss/shopPromoCode"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { BRANCH_IDS_BY_CITY, SHOP_BRANCHES } from "@/lib/sushiboss/shopBranches"
import { normalizeStoredShopCityId, type ShopCityId } from "@/lib/i18n/types"
import { getFullAuthToken } from "@/lib/auth/authSession"
import { decodeJwtRoles, hasAnyRole } from "@/lib/auth/jwtRoles"

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE" | "EXPIRED" | "EXHAUSTED" | "SCHEDULED"

type DraftForm = {
    code: string
    branchId: string
    discountType: ShopPromoDiscountType
    discountValue: string
    validFrom: string
    validUntil: string
    maxTotalUses: string
    maxUsesPerCustomer: string
    minSubtotalCents: string
    active: boolean
}

const emptyDraft: DraftForm = {
    code: "",
    branchId: "",
    discountType: "FIXED_CENTS",
    discountValue: "",
    validFrom: "",
    validUntil: "",
    maxTotalUses: "",
    maxUsesPerCustomer: "",
    minSubtotalCents: "",
    active: true,
}

function toDraft(promo: ShopPromoCodeDTO): DraftForm {
    return {
        code: promo.code,
        branchId: promo.branchId ?? "",
        discountType: promo.discountType,
        // FIXED_CENTS is stored in haléře (cents); the form field is in whole koruny.
        discountValue: promo.discountType === "FIXED_CENTS"
            ? String(promo.discountValue / 100)
            : String(promo.discountValue),
        validFrom: promo.validFrom ? promo.validFrom.slice(0, 10) : "",
        validUntil: promo.validUntil ? promo.validUntil.slice(0, 10) : "",
        maxTotalUses: promo.maxTotalUses != null ? String(promo.maxTotalUses) : "",
        maxUsesPerCustomer: promo.maxUsesPerCustomer != null ? String(promo.maxUsesPerCustomer) : "",
        // minSubtotalCents is stored in haléře; the form field is in whole koruny.
        minSubtotalCents: promo.minSubtotalCents != null ? String(promo.minSubtotalCents / 100) : "",
        active: promo.active,
    }
}

function parseLong(s: string): number | null {
    if (s.trim() === "") return null
    const n = Number(s)
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null
}

function discountBadge(promo: ShopPromoCodeDTO, labelFree: string): string {
    switch (promo.discountType) {
        case "FIXED_CENTS":
            return promo.discountValue > 0 ? `−${formatCzkFromCents(promo.discountValue)}` : formatCzkFromCents(promo.discountValue)
        case "PERCENT":
            return promo.discountValue > 0 ? `−${promo.discountValue}%` : `${promo.discountValue}%`
        case "FREE_DELIVERY":
            return labelFree
    }
}

function statusOf(promo: ShopPromoCodeDTO): StatusFilter {
    if (!promo.active) return "INACTIVE"
    const now = new Date()
    if (promo.validFrom && now < new Date(promo.validFrom)) return "SCHEDULED"
    if (promo.validUntil && now >= new Date(promo.validUntil)) return "EXPIRED"
    if (promo.maxTotalUses != null && promo.totalUsesCount >= promo.maxTotalUses) return "EXHAUSTED"
    return "ACTIVE"
}

export default function PromoCodesPage() {
    const t = useTranslation()
    const [codes, setCodes] = useState<ShopPromoCodeDTO[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [search, setSearch] = useState("")
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL")
    const [modalOpen, setModalOpen] = useState(false)
    const [editing, setEditing] = useState<ShopPromoCodeDTO | null>(null)
    const [draft, setDraft] = useState<DraftForm>(emptyDraft)
    const [saving, setSaving] = useState(false)
    const [formError, setFormError] = useState<string | null>(null)
    const [deleteTarget, setDeleteTarget] = useState<ShopPromoCodeDTO | null>(null)
    const [copied, setCopied] = useState<string | null>(null)
    const [isSuperAdmin, setIsSuperAdmin] = useState(false)

    useEffect(() => {
        setIsSuperAdmin(hasAnyRole(decodeJwtRoles(getFullAuthToken()), ["SUPERADMIN"]))
    }, [])

    /** Staff's city, derived from the loaded (server-scoped) codes or localStorage. */
    const staffCityId: ShopCityId = useMemo(() => {
        if (codes.length > 0 && codes[0].cityId) {
            return normalizeStoredShopCityId(codes[0].cityId)
        }
        try {
            return normalizeStoredShopCityId(localStorage.getItem("sushiboss_city"))
        } catch {
            return normalizeStoredShopCityId(null)
        }
    }, [codes])

    const branchOptions = useMemo(() => BRANCH_IDS_BY_CITY[staffCityId] ?? [], [staffCityId])

    const load = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            setCodes(await listPromoCodes())
        } catch {
            setError(t.venue.promoCodesError)
        } finally {
            setLoading(false)
        }
    }, [t.venue.promoCodesError])

    useEffect(() => {
        void load()
    }, [load])

    const filtered = useMemo(() => {
        const q = search.trim().toUpperCase()
        return codes
            .filter(
                p =>
                    (q === "" || p.code.toUpperCase().includes(q)) &&
                    (statusFilter === "ALL" || statusOf(p) === statusFilter)
            )
            .sort((a, b) => b.code.localeCompare(a.code))
    }, [codes, search, statusFilter])

    const openCreate = useCallback(() => {
        setEditing(null)
        setDraft(emptyDraft)
        setFormError(null)
        setModalOpen(true)
    }, [])

    const openEdit = useCallback((promo: ShopPromoCodeDTO) => {
        setEditing(promo)
        setDraft(toDraft(promo))
        setFormError(null)
        setModalOpen(true)
    }, [])

    const save = useCallback(async () => {
        const code = draft.code.trim().toUpperCase()
        if (!code) {
            setFormError(t.venue.promoCodesErrCodeRequired)
            return
        }
        const discountValue = parseLong(draft.discountValue) ?? 0
        if (draft.discountType !== "FREE_DELIVERY") {
            if (discountValue <= 0) {
                setFormError(t.venue.promoCodesErrDiscountValuePositive)
                return
            }
            if (draft.discountType === "PERCENT" && discountValue > 100) {
                setFormError(t.venue.promoCodesErrDiscountValuePercentRange)
                return
            }
        }
        // The form is in whole koruny; FIXED_CENTS and the minimum subtotal are stored in haléře.
        const discountValueToStore = draft.discountType === "FIXED_CENTS" ? discountValue * 100 : discountValue
        const minSubtotal = parseLong(draft.minSubtotalCents)
        const minSubtotalCentsToStore = minSubtotal != null ? minSubtotal * 100 : null
        const payload = {
            code,
            branchId: draft.branchId || null,
            discountType: draft.discountType,
            discountValue: discountValueToStore,
            validFrom: draft.validFrom ? `${draft.validFrom}T00:00:00` : null,
            validUntil: draft.validUntil ? `${draft.validUntil}T23:59:59` : null,
            maxTotalUses: parseLong(draft.maxTotalUses),
            maxUsesPerCustomer: parseLong(draft.maxUsesPerCustomer),
            minSubtotalCents: minSubtotalCentsToStore,
            active: draft.active,
        }
        setSaving(true)
        setFormError(null)
        try {
            if (editing) {
                await updatePromoCode(editing.id, payload)
            } else {
                await createPromoCode(payload)
            }
            setModalOpen(false)
            await load()
        } catch (e: unknown) {
            const msg = e instanceof Error ? e.message : t.venue.promoCodesError
            setFormError(msg.includes("already exists") ? t.venue.promoCodesCodeDuplicate : msg)
        } finally {
            setSaving(false)
        }
    }, [draft, editing, load, t.venue])

    const confirmDelete = useCallback(async () => {
        if (!deleteTarget) return
        try {
            await deletePromoCode(deleteTarget.id)
            setDeleteTarget(null)
            await load()
        } catch {
            setError(t.venue.promoCodesError)
        }
    }, [deleteTarget, load, t.venue.promoCodesError])

    const copyCode = useCallback((code: string) => {
        void navigator.clipboard?.writeText(code)
        setCopied(code)
        setTimeout(() => setCopied(null), 1200)
    }, [])

    const statusFilters: { id: StatusFilter; label: string }[] = [
        { id: "ALL", label: t.venue.promoCodesFilterAll },
        { id: "ACTIVE", label: t.venue.promoCodesFilterActive },
        { id: "INACTIVE", label: t.venue.promoCodesFilterInactive },
        { id: "SCHEDULED", label: t.venue.promoCodesFilterScheduled },
        { id: "EXPIRED", label: t.venue.promoCodesFilterExpired },
        { id: "EXHAUSTED", label: t.venue.promoCodesFilterExhausted },
    ]

    const discountTypeOptions = [
        { id: "FIXED_CENTS" as ShopPromoDiscountType, label: t.venue.promoCodesDiscountFixed },
        { id: "PERCENT" as ShopPromoDiscountType, label: t.venue.promoCodesDiscountPercent },
        { id: "FREE_DELIVERY" as ShopPromoDiscountType, label: t.venue.promoCodesDiscountFreeDelivery },
    ]

    return (
        <div className="mx-auto w-full max-w-[1920px] space-y-4 px-4 py-6 sm:px-6 lg:px-8">
            <div className="glass no-glass-hover rounded-2xl p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                            {t.venue.promoCodesTitle}
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                            {t.venue.promoCodesSubtitle}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-medium text-white transition hover:bg-rose-500"
                    >
                        <Plus className="h-4 w-4" />
                        {t.venue.promoCodesCreate}
                    </button>
                </div>
            </div>

            <div className="glass no-glass-hover rounded-2xl p-4 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center gap-3">
                    <input
                        type="text"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder={t.venue.promoCodesSearch}
                        className="h-10 min-w-0 flex-1 rounded-xl border border-black/10 bg-transparent px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sushiboss-brown focus:outline-none dark:border-white/10 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                    />
                    <div className="flex flex-wrap gap-2">
                        {statusFilters.map(f => (
                            <button
                                key={f.id}
                                type="button"
                                onClick={() => setStatusFilter(f.id)}
                                className={clsx(
                                    "h-8 rounded-lg border px-3 text-xs transition",
                                    statusFilter === f.id
                                        ? "border-rose-500/45 bg-rose-500/10 text-rose-600 dark:text-rose-300"
                                        : "border-black/10 text-zinc-600 hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                                )}
                            >
                                {f.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{t.venue.promoCodesLoading}</p>
                ) : error ? (
                    <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
                ) : filtered.length === 0 ? (
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">{t.venue.promoCodesEmpty}</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] border-collapse text-sm">
                            <thead>
                                <tr className="border-b border-black/10 text-left text-xs uppercase tracking-wide text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                                    <th className="py-2 pr-4 font-medium">{t.venue.promoCodesColCode}</th>
                                    <th className="py-2 pr-4 font-medium">{t.venue.promoCodesColCity}</th>
                                    <th className="py-2 pr-4 font-medium">{t.venue.promoCodesColDiscount}</th>
                                    <th className="py-2 pr-4 font-medium">{t.venue.promoCodesColStatus}</th>
                                    <th className="py-2 pr-4 font-medium">{t.venue.promoCodesColUsage}</th>
                                    <th className="py-2 pr-4 font-medium">{t.venue.promoCodesColValidity}</th>
                                    <th className="py-2 pr-4 font-medium">{t.venue.promoCodesColMinSubtotal}</th>
                                    <th className="py-2 pr-2 text-right font-medium"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map(p => {
                                    const status = statusOf(p)
                                    return (
                                        <tr
                                            key={p.id}
                                            className="border-b border-black/5 align-top last:border-0 dark:border-white/5"
                                        >
                                            <td className="py-3 pr-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-medium text-zinc-900 dark:text-zinc-100">
                                                        {p.code}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyCode(p.code)}
                                                        className="text-zinc-400 transition hover:text-zinc-700 dark:hover:text-zinc-200"
                                                        title={t.venue.promoCodesCopy}
                                                    >
                                                        {copied === p.code ? (
                                                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                                                        ) : (
                                                            <Copy className="h-3.5 w-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="py-3 pr-4">
                                                <div className="flex flex-col gap-0.5">
                                                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                                                        {p.branchId
                                                            ? SHOP_BRANCHES[p.branchId]?.name ?? SHOP_BRANCHES[p.branchId]?.addressShort ?? p.branchId
                                                            : `${t.shop.cities[p.cityId as ShopCityId] ?? p.cityId} — ${t.venue.promoCodesAllBranches}`}
                                                    </span>
                                                    <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-400 dark:text-zinc-500">
                                                        {p.currency}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 pr-4 text-zinc-700 dark:text-zinc-300">
                                                {discountBadge(p, t.venue.promoCodesDiscountFreeDelivery)}
                                            </td>
                                            <td className="py-3 pr-4">
                                                <span
                                                    className={clsx(
                                                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium",
                                                        status === "ACTIVE" &&
                                                            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
                                                        status === "INACTIVE" &&
                                                            "bg-zinc-500/10 text-zinc-600 dark:text-zinc-300",
                                                        status === "SCHEDULED" &&
                                                            "bg-sky-500/10 text-sky-700 dark:text-sky-300",
                                                        status === "EXPIRED" &&
                                                            "bg-amber-500/10 text-amber-700 dark:text-amber-300",
                                                        status === "EXHAUSTED" &&
                                                            "bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                                    )}
                                                >
                                                    {status === "ACTIVE"
                                                        ? t.venue.promoCodesStatusActive
                                                        : status === "INACTIVE"
                                                          ? t.venue.promoCodesStatusInactive
                                                          : status === "SCHEDULED"
                                                            ? t.venue.promoCodesStatusScheduled
                                                            : status === "EXPIRED"
                                                              ? t.venue.promoCodesStatusExpired
                                                              : t.venue.promoCodesStatusExhausted}
                                                </span>
                                            </td>
                                            <td className="py-3 pr-4 text-zinc-700 dark:text-zinc-300">
                                                {p.maxTotalUses != null
                                                    ? `${p.totalUsesCount} / ${p.maxTotalUses}`
                                                    : (
                                                        <>
                                                            {p.totalUsesCount} /{" "}
                                                            <span className="text-xl leading-none align-[-2px]">∞</span>
                                                        </>
                                                    )}
                                            </td>
                                            <td className="py-3 pr-4 text-zinc-700 dark:text-zinc-300">
                                                {p.validFrom || p.validUntil
                                                    ? [p.validFrom?.slice(0, 10), p.validUntil?.slice(0, 10)]
                                                          .filter(Boolean)
                                                          .join(" — ")
                                                    : t.venue.promoCodesValidityAlways}
                                            </td>
                                            <td className="py-3 pr-4 text-zinc-700 dark:text-zinc-300">
                                                {p.minSubtotalCents != null
                                                    ? formatCzkFromCents(p.minSubtotalCents)
                                                    : "—"}
                                            </td>
                                            <td className="py-3 pr-2 text-right">
                                                <div className="inline-flex gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => openEdit(p)}
                                                        className="grid h-8 w-8 place-items-center rounded-lg border border-black/10 text-zinc-600 transition hover:bg-black/5 dark:border-white/10 dark:text-zinc-300 dark:hover:bg-white/10"
                                                        title={t.venue.promoCodesSave}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeleteTarget(p)}
                                                        className="grid h-8 w-8 place-items-center rounded-lg border border-rose-500/40 text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-300"
                                                        title={t.venue.promoCodesDelete}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <AppModal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? t.venue.promoCodesSave : t.venue.promoCodesCreate}
                maxWidthClass="max-w-lg"
            >
                <div className="space-y-4">
                    <label className="block">
                        <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                            {t.venue.promoCodesCodeLabel}
                        </span>
                        <input
                            type="text"
                            value={draft.code}
                            onChange={e => setDraft(d => ({ ...d, code: e.target.value.toUpperCase() }))}
                            placeholder={t.venue.promoCodesCodePlaceholder}
                            className="h-10 w-full rounded-xl border border-black/10 bg-transparent px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-sushiboss-brown focus:outline-none dark:border-white/10 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                        />
                    </label>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.promoCodesDiscountTypeLabel}
                            </span>
                            <OptionSelect
                                options={discountTypeOptions}
                                value={draft.discountType}
                                onChange={v => setDraft(d => ({ ...d, discountType: v }))}
                                elevated
                            />
                        </label>
                        {draft.discountType !== "FREE_DELIVERY" ? (
                            <label className="block">
                                <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                    {t.venue.promoCodesDiscountValueLabel}
                                </span>
                                <input
                                    type="number"
                                    min={0}
                                    max={draft.discountType === "PERCENT" ? 100 : undefined}
                                    value={draft.discountValue}
                                    onChange={e => setDraft(d => ({ ...d, discountValue: e.target.value.replace(/^-/, "") }))}
                                    className="h-10 w-full rounded-xl border border-black/10 bg-transparent px-3 text-sm text-zinc-900 focus:border-sushiboss-brown focus:outline-none dark:border-white/10 dark:text-zinc-100"
                                />
                            </label>
                        ) : null}
                    </div>

                    {isSuperAdmin && branchOptions.length > 1 ? (
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.promoCodesBranchLabel}
                            </span>
                            <OptionSelect
                                options={[
                                    { id: "", label: t.venue.promoCodesAllBranches },
                                    ...branchOptions.map(bid => ({
                                        id: bid,
                                        label: SHOP_BRANCHES[bid]?.name ?? SHOP_BRANCHES[bid]?.addressShort ?? bid,
                                    })),
                                ]}
                                value={draft.branchId}
                                onChange={v => setDraft(d => ({ ...d, branchId: v }))}
                                elevated
                            />
                        </label>
                    ) : null}

                    <div className="grid grid-cols-2 gap-4">
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.promoCodesValidFrom}
                            </span>
                            <DatePicker
                                value={draft.validFrom}
                                onChange={v => setDraft(d => ({ ...d, validFrom: v }))}
                                placeholder={t.venue.promoCodesValidFrom}
                                max={draft.validUntil || undefined}
                                elevated
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.promoCodesValidUntil}
                            </span>
                            <DatePicker
                                value={draft.validUntil}
                                onChange={v => setDraft(d => ({ ...d, validUntil: v }))}
                                placeholder={t.venue.promoCodesValidUntil}
                                min={draft.validFrom || undefined}
                                elevated
                            />
                        </label>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.promoCodesMaxTotalUses}
                            </span>
                            <input
                                type="number"
                                min={0}
                                value={draft.maxTotalUses}
                                onChange={e => setDraft(d => ({ ...d, maxTotalUses: e.target.value.replace(/^-/, "") }))}
                                className="h-10 w-full rounded-xl border border-black/10 bg-transparent px-3 text-sm text-zinc-900 focus:border-sushiboss-brown focus:outline-none dark:border-white/10 dark:text-zinc-100"
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.promoCodesMaxPerCustomer}
                            </span>
                            <input
                                type="number"
                                min={0}
                                value={draft.maxUsesPerCustomer}
                                onChange={e => setDraft(d => ({ ...d, maxUsesPerCustomer: e.target.value.replace(/^-/, "") }))}
                                className="h-10 w-full rounded-xl border border-black/10 bg-transparent px-3 text-sm text-zinc-900 focus:border-sushiboss-brown focus:outline-none dark:border-white/10 dark:text-zinc-100"
                            />
                        </label>
                        <label className="block">
                            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.promoCodesMinSubtotal}
                            </span>
                            <input
                                type="number"
                                min={0}
                                value={draft.minSubtotalCents}
                                onChange={e => setDraft(d => ({ ...d, minSubtotalCents: e.target.value.replace(/^-/, "") }))}
                                className="h-10 w-full rounded-xl border border-black/10 bg-transparent px-3 text-sm text-zinc-900 focus:border-sushiboss-brown focus:outline-none dark:border-white/10 dark:text-zinc-100"
                            />
                        </label>
                    </div>

                    <div className="flex flex-wrap gap-5">
                        <label className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                            <LuxuryCheckbox
                                checked={draft.active}
                                onChange={v => setDraft(d => ({ ...d, active: v }))}
                                aria-label={t.venue.promoCodesActive}
                            />
                            {t.venue.promoCodesActive}
                        </label>
                    </div>

                    {formError ? (
                        <p className="text-xs text-rose-600 dark:text-rose-400">{formError}</p>
                    ) : null}

                    <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="h-10 rounded-xl border border-black/10 px-4 text-sm transition hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/10"
                        >
                            {t.common.cancel}
                        </button>
                        <button
                            type="button"
                            onClick={() => void save()}
                            disabled={saving}
                            className="h-10 rounded-xl bg-rose-600 px-5 text-sm font-medium text-white transition hover:bg-rose-500 disabled:opacity-60"
                        >
                            {t.venue.promoCodesSave}
                        </button>
                    </div>
                </div>
            </AppModal>

            <ConfirmDialog
                open={deleteTarget != null}
                onClose={() => setDeleteTarget(null)}
                title={t.venue.promoCodesDeleteConfirm}
                message={t.venue.promoCodesDeleteMessage}
                confirmLabel={t.venue.promoCodesDelete}
                variant="danger"
                onConfirm={() => void confirmDelete()}
            />
        </div>
    )
}

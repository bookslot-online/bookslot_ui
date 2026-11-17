"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ArrowUpRight, Banknote, CreditCard, X } from "lucide-react"
import clsx from "clsx"
import { DeliveryAddressFormFields } from "@/components/sushiboss/DeliveryAddressFormFields"
import { ShopFulfillmentPicker, desiredReadyAtIso } from "@/components/sushiboss/ShopFulfillmentPicker"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { getLocale } from "@/lib/i18n"
import type { Locale, ShopCityId } from "@/lib/i18n/types"
import {
    emptyDeliveryAddressForCity,
    hasGeoCoordinates,
    isDeliveryAddressComplete,
    normalizeDeliveryPayload,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"
import { countryBiasForCity, mapsLanguageForLocale } from "@/lib/sushiboss/deliveryAddressLocale"
import { calculateDeliveryQuote } from "@/lib/sushiboss/deliveryQuote"
import { geocodeDeliveryAddress } from "@/lib/sushiboss/geocodeAddress"
import { getShopBranch, getDefaultBranchIdForCity, isShopBranchId } from "@/lib/sushiboss/shopBranches"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { shopOrderTotalCents } from "@/lib/sushiboss/shopCheckoutTotals"
import {
    amountDueAfterFulfillmentChange,
    cashCreditDueCents,
    previewPromoDiscountCents,
} from "@/lib/sushiboss/shopDeliveryFeeSettlement"
import {
    listFulfillmentTimeSlots,
    pickupAddressFromBranch,
    resolvePersistedFulfillment,
    timeZoneForShopCity,
    ymdHmInZone,
    type ShopFulfillmentChannel,
    type ShopFulfillmentTiming,
} from "@/lib/sushiboss/shopFulfillmentSchedule"
import { shopFulfillmentScheduleErrorMessage } from "@/lib/sushiboss/shopPromoCodeMessages"
import { updateVenueOrderFulfillment } from "@/lib/sushiboss/shopVenueOrderActions"
import { useModalScrollLock } from "@/lib/ui/useModalScrollLock"
import type { ShopOrderTotalsApi } from "@/lib/sushiboss/shopOrderTotals"

const SUMMARY_DELIVERY_INPUT_CLS =
    "h-8 w-[5.5rem] rounded-lg border border-black/[0.08] bg-white px-2 text-right text-sm tabular-nums text-zinc-900 outline-none transition focus:border-rose-500/50 dark:border-white/[0.08] dark:bg-white/5 dark:text-zinc-100"

export type VenueFulfillmentOrder = {
    id: string
    cityId: string
    branchId?: string | null
    fulfillmentChannel?: string | null
    desiredReadyAt?: string | null
    paymentMethod?: string | null
    paymentStatus?: string | null
    paidAmountCents?: number | null
    cashRefundedToCustomerCents?: number | null
    totals: ShopOrderTotalsApi | null
    deliveryAddress?: {
        line1?: string | null
        line2?: string | null
        city?: string | null
        postalCode?: string | null
        country?: string | null
        note?: string | null
        latitude?: number | null
        longitude?: number | null
        placeId?: string | null
    } | null
}

type VenueEditFulfillmentDialogProps = {
    open: boolean
    order: VenueFulfillmentOrder | null
    onClose: () => void
    onSaved: () => void
}

function parseDeliveryFeeCents(raw: string): number {
    const normalized = raw.trim().replace(",", ".")
    if (!normalized) return 0
    const value = Number.parseFloat(normalized)
    if (!Number.isFinite(value) || value < 0) return 0
    return Math.round(value * 100)
}

function formatDeliveryFeeInputFromCents(cents: number): string {
    return String(Math.round(cents / 100))
}

function interp(template: string, vars: Record<string, string>): string {
    return Object.entries(vars).reduce((acc, [k, v]) => acc.replaceAll(`{${k}}`, v), template)
}

function addressFromOrder(
    address: VenueFulfillmentOrder["deliveryAddress"],
    cityId: string
): DeliveryAddressPayload {
    if (!address) return emptyDeliveryAddressForCity(cityId)
    return normalizeDeliveryPayload({
        line1: address.line1 ?? "",
        line2: address.line2 ?? "",
        city: address.city ?? "",
        postalCode: address.postalCode ?? "",
        country: address.country ?? "",
        note: address.note ?? "",
        latitude: address.latitude,
        longitude: address.longitude,
        placeId: address.placeId,
    })
}

function initialChannel(order: VenueFulfillmentOrder): ShopFulfillmentChannel {
    return order.fulfillmentChannel === "PICKUP" ? "PICKUP" : "DELIVERY"
}

function initialSchedule(order: VenueFulfillmentOrder): {
    timing: ShopFulfillmentTiming
    ymd: string | null
    hm: string | null
} {
    const channel = initialChannel(order)
    if (!order.desiredReadyAt) {
        return { timing: "asap", ymd: null, hm: null }
    }
    const tz = timeZoneForShopCity(order.cityId)
    const at = new Date(order.desiredReadyAt)
    if (Number.isNaN(at.getTime())) {
        return { timing: "asap", ymd: null, hm: null }
    }
    const { ymd, hm } = ymdHmInZone(at, tz)
    return resolvePersistedFulfillment({ channel, timing: "scheduled", ymd, hm }, order.cityId as ShopCityId)
}

export function VenueEditFulfillmentDialog({
    open,
    order,
    onClose,
    onSaved,
}: VenueEditFulfillmentDialogProps) {
    const t = useTranslation()
    const [locale, setLocale] = useState<Locale>("uk")
    const [channel, setChannel] = useState<ShopFulfillmentChannel>("DELIVERY")
    const [timing, setTiming] = useState<ShopFulfillmentTiming>("asap")
    const [ymd, setYmd] = useState<string | null>(null)
    const [hm, setHm] = useState<string | null>(null)
    const [address, setAddress] = useState<DeliveryAddressPayload>(() => emptyDeliveryAddressForCity("cz_praha"))
    const [deliveryFeeInput, setDeliveryFeeInput] = useState("0")
    const [deliveryFeeOverridden, setDeliveryFeeOverridden] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [mounted, setMounted] = useState(false)
    const hydratedOrderIdRef = useRef<string | null>(null)

    useModalScrollLock(open)

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        const sync = () => setLocale(getLocale())
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && !submitting) {
                e.preventDefault()
                onClose()
            }
        }
        document.addEventListener("keydown", onKey)
        return () => document.removeEventListener("keydown", onKey)
    }, [onClose, open, submitting])

    useEffect(() => {
        if (!open) {
            hydratedOrderIdRef.current = null
            return
        }
        if (!order) return
        if (hydratedOrderIdRef.current === order.id) return
        hydratedOrderIdRef.current = order.id
        const nextChannel = initialChannel(order)
        const schedule = initialSchedule(order)
        setChannel(nextChannel)
        setTiming(schedule.timing)
        setYmd(schedule.ymd)
        setHm(schedule.hm)
        setAddress(
            order.deliveryAddress && nextChannel === "DELIVERY"
                ? addressFromOrder(order.deliveryAddress, order.cityId)
                : emptyDeliveryAddressForCity(order.cityId)
        )
        setDeliveryFeeInput(formatDeliveryFeeInputFromCents(order.totals?.deliveryFeeCents ?? 0))
        setDeliveryFeeOverridden(false)
        setError(null)
        setSubmitting(false)
    }, [open, order])

    const cityId = (order?.cityId ?? "cz_praha") as ShopCityId
    const pickupBranch = useMemo(() => {
        const raw = order?.branchId
        const id = raw && isShopBranchId(raw) ? raw : getDefaultBranchIdForCity(cityId)
        return getShopBranch(id)
    }, [cityId, order?.branchId])

    const subtotalCents = order?.totals?.subtotalCents ?? 0

    const deliveryQuote = useMemo(() => {
        if (channel === "PICKUP") return null
        return calculateDeliveryQuote(cityId, subtotalCents, normalizeDeliveryPayload(address))
    }, [address, channel, cityId, subtotalCents])

    const quotedDeliveryFeeCents = deliveryQuote?.status === "ok" ? deliveryQuote.deliveryFeeCents : 0

    useEffect(() => {
        if (deliveryFeeOverridden) return
        setDeliveryFeeInput(formatDeliveryFeeInputFromCents(quotedDeliveryFeeCents))
    }, [deliveryFeeOverridden, quotedDeliveryFeeCents])

    useEffect(() => {
        if (!open || !order || channel !== "DELIVERY") return
        const payload = addressFromOrder(order.deliveryAddress, order.cityId)
        if (hasGeoCoordinates(payload) || !isDeliveryAddressComplete(payload)) return
        let cancelled = false
        void geocodeDeliveryAddress(
            payload,
            countryBiasForCity(cityId),
            mapsLanguageForLocale(locale)
        ).then(coords => {
            if (!cancelled && coords) {
                setAddress(prev =>
                    normalizeDeliveryPayload({
                        ...prev,
                        latitude: coords.latitude,
                        longitude: coords.longitude,
                    })
                )
            }
        })
        return () => {
            cancelled = true
        }
    }, [channel, cityId, locale, open, order?.id])

    const newFeeCents = channel === "PICKUP" ? 0 : deliveryFeeOverridden
        ? parseDeliveryFeeCents(deliveryFeeInput)
        : quotedDeliveryFeeCents
    const newDiscountCents = order?.totals
        ? previewPromoDiscountCents(order.totals, newFeeCents)
        : 0
    const newTotalCents = shopOrderTotalCents(subtotalCents, newFeeCents, newDiscountCents)
    const oldTotalCents = order?.totals?.totalCents ?? 0
    const paidAmountCents = order?.paidAmountCents ?? 0
    const cashRefundedCents = order?.cashRefundedToCustomerCents ?? 0
    const cardPaid = order?.paymentMethod === "CARD" && order?.paymentStatus === "PAID"
    const refundCents = cardPaid
        ? cashCreditDueCents(paidAmountCents, cashRefundedCents, newTotalCents)
        : 0
    const collectCents = amountDueAfterFulfillmentChange(
        cardPaid ? paidAmountCents : 0,
        newTotalCents,
        cardPaid ? cashRefundedCents : 0
    )
    const unpaidCollectDelta = !cardPaid ? newTotalCents - oldTotalCents : 0

    const deliveryAddressLabels = useMemo(
        () => ({
            search: t.profile.deliverySearchAddress,
            searchPlaceholder: t.profile.deliverySearchPlaceholder,
            searchHint: t.profile.deliverySearchHint,
            mapsError: t.profile.deliveryMapsError,
            line1: t.profile.deliveryLine1,
            line2: t.profile.deliveryLine2,
            city: t.profile.deliveryCity,
            postalCode: t.profile.deliveryPostalCode,
            country: t.profile.deliveryCountry,
            note: t.profile.deliveryNote,
            structuredPending: t.profile.deliveryAddressStructuredPending,
        }),
        [t.profile]
    )

    const slotMissing = timing === "scheduled" && (!ymd || !hm)
    const addressMissing = channel === "DELIVERY" && !isDeliveryAddressComplete(address)
    const quoteMissing =
        channel === "DELIVERY" && deliveryQuote?.status !== "ok" && !deliveryFeeOverridden
    const canSave = !submitting && !slotMissing && !addressMissing && !quoteMissing
    const onSlotChange = useCallback((nextYmd: string, nextHm: string) => {
        setYmd(nextYmd)
        setHm(nextHm || null)
    }, [])

    const save = useCallback(async () => {
        if (!order || !canSave) return
        if (timing === "scheduled") {
            const slots = ymd ? listFulfillmentTimeSlots(cityId, channel, ymd) : []
            if (!ymd || !hm || !slots.includes(hm)) {
                setError(t.venue.createOrderSlotRequired)
                return
            }
        }
        setSubmitting(true)
        setError(null)
        try {
            const readyIso = desiredReadyAtIso(timing, cityId, ymd, hm)
            await updateVenueOrderFulfillment(order.id, {
                fulfillmentChannel: channel,
                asap: timing === "asap",
                desiredReadyAt: readyIso,
                deliveryFeeCents: newFeeCents,
                deliveryAddress:
                    channel === "PICKUP"
                        ? pickupAddressFromBranch(pickupBranch)
                        : normalizeDeliveryPayload(address),
            })
            onSaved()
            onClose()
        } catch (e) {
            const raw = e instanceof Error ? e.message : ""
            setError(
                shopFulfillmentScheduleErrorMessage(raw, t.shop) ??
                    (raw.trim() ? raw : t.venue.updateFailed)
            )
        } finally {
            setSubmitting(false)
        }
    }, [
        address,
        canSave,
        channel,
        cityId,
        hm,
        newFeeCents,
        onClose,
        onSaved,
        order,
        pickupBranch,
        t.shop,
        t.venue,
        timing,
        ymd,
    ])

    const onAddressChange = useCallback((next: DeliveryAddressPayload) => {
        setAddress(next)
        setDeliveryFeeOverridden(false)
    }, [])

    const onChannelChange = useCallback(
        (next: ShopFulfillmentChannel) => {
            setChannel(next)
            if (next === "PICKUP") {
                setDeliveryFeeOverridden(false)
                setDeliveryFeeInput("0")
                return
            }
            setAddress(prev => {
                if (isDeliveryAddressComplete(prev)) return prev
                if (!order) return prev
                const fromOrder = addressFromOrder(order.deliveryAddress, order.cityId)
                return isDeliveryAddressComplete(fromOrder) ? fromOrder : prev
            })
        },
        [order]
    )

    if (!open || !mounted || !order) return null

    const moneyLabel = formatCzkFromCents
    const impact =
        refundCents > 0
            ? {
                  tone: "refund" as const,
                  title: interp(t.venue.editFulfillmentRefundCash, { amount: moneyLabel(refundCents) }),
                  Icon: Banknote,
              }
            : collectCents > 0 && cardPaid
              ? {
                    tone: "surcharge" as const,
                    title: interp(t.venue.editFulfillmentCollectCardSurcharge, {
                        amount: moneyLabel(collectCents),
                    }),
                    Icon: CreditCard,
                }
              : unpaidCollectDelta > 0
                ? {
                      tone: "surcharge" as const,
                      title: interp(t.venue.editFulfillmentCollectMore, {
                          amount: moneyLabel(unpaidCollectDelta),
                      }),
                      Icon: ArrowUpRight,
                  }
                : unpaidCollectDelta < 0
                  ? {
                        tone: "refund" as const,
                        title: interp(t.venue.editFulfillmentRefundCash, {
                            amount: moneyLabel(-unpaidCollectDelta),
                        }),
                        Icon: Banknote,
                    }
                  : {
                        tone: "same" as const,
                        title: interp(t.venue.editFulfillmentSameTotal, {
                            amount: moneyLabel(newTotalCents),
                        }),
                        Icon: Banknote,
                    }

    return createPortal(
        <div className="fixed inset-0 z-[160] flex items-end justify-center sm:items-center">
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={() => {
                    if (!submitting) onClose()
                }}
                aria-hidden
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="venue-edit-fulfillment-title"
                className="relative flex max-h-[min(92dvh,760px)] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-black/[0.08] bg-zinc-50/95 text-zinc-900 shadow-2xl shadow-black/25 backdrop-blur-xl dark:border-white/[0.07] dark:bg-[#0f1612]/95 dark:text-sushiboss-dust sm:mx-4 sm:rounded-3xl"
            >
                    <div className="flex shrink-0 items-start justify-between gap-4 border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.06]">
                        <div>
                            <h2
                                id="venue-edit-fulfillment-title"
                                className="text-lg font-semibold tracking-tight"
                            >
                                {t.venue.editFulfillmentTitle}
                            </h2>
                            <p className="mt-1 max-w-md text-sm leading-relaxed text-zinc-500 dark:text-sushiboss-ash">
                                {t.venue.editFulfillmentDescription}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="rounded-xl p-2 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-900 disabled:opacity-50 dark:hover:bg-white/5 dark:hover:text-sushiboss-dust"
                            aria-label={t.common.close}
                        >
                            <X size={18} />
                        </button>
                    </div>

                    <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4">
                        {error ? (
                            <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-sm text-rose-700 dark:text-rose-300">
                                {error}
                            </p>
                        ) : null}

                        <ShopFulfillmentPicker
                            cityId={cityId}
                            locale={locale}
                            channel={channel}
                            timing={timing}
                            selectedYmd={ymd}
                            selectedHm={hm}
                            pickupAddressLine={channel === "PICKUP" ? pickupBranch.addressLine : null}
                            labels={{
                                title: t.venue.createOrderFulfillmentTitle,
                                delivery: t.venue.createOrderFulfillmentDelivery,
                                deliveryHint: t.venue.createOrderFulfillmentDeliveryHint,
                                pickup: t.venue.createOrderFulfillmentPickup,
                                pickupHint: t.venue.createOrderFulfillmentPickupHint,
                                when: t.venue.createOrderWhenTitle,
                                asap: t.venue.createOrderAsap,
                                asapHint: t.venue.createOrderAsapHint,
                                scheduled: t.venue.createOrderScheduled,
                                scheduledHint: t.venue.createOrderScheduledHint,
                                date: t.venue.createOrderDate,
                                time: t.venue.createOrderTime,
                                today: t.venue.createOrderToday,
                                tomorrow: t.venue.createOrderTomorrow,
                                pickupAt: t.venue.pickupLocationSection,
                                noSlots: t.venue.createOrderNoSlots,
                            }}
                            onChannelChange={onChannelChange}
                            onTimingChange={setTiming}
                            onSlotChange={onSlotChange}
                        />

                        {channel === "DELIVERY" ? (
                            <section className="space-y-3">
                                <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                                    {t.venue.deliveryAddressSection}
                                </h3>
                                <DeliveryAddressFormFields
                                    value={address}
                                    onChange={onAddressChange}
                                    labels={deliveryAddressLabels}
                                    countryBias={countryBiasForCity(cityId)}
                                    mapsLanguage={mapsLanguageForLocale(locale)}
                                />
                            </section>
                        ) : (
                            <p className="rounded-2xl border border-black/[0.06] bg-white/70 px-4 py-3 text-sm text-zinc-600 dark:border-white/[0.07] dark:bg-white/[0.04] dark:text-zinc-300">
                                {t.venue.editFulfillmentPickupFeeZero}
                            </p>
                        )}

                        <section className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white/80 shadow-sm dark:border-white/[0.07] dark:bg-white/[0.04]">
                            <div className="space-y-2.5 px-4 py-3.5">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400 dark:text-zinc-500">
                                    {t.venue.editFulfillmentImpactTitle}
                                </p>
                                {channel === "DELIVERY" ? (
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="text-zinc-600 dark:text-zinc-400">
                                            {t.venue.createOrderDeliveryFee}
                                        </span>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={deliveryFeeInput}
                                            onChange={e => {
                                                setDeliveryFeeOverridden(true)
                                                setDeliveryFeeInput(e.target.value)
                                            }}
                                            className={SUMMARY_DELIVERY_INPUT_CLS}
                                            aria-label={t.venue.createOrderDeliveryFee}
                                        />
                                    </div>
                                ) : null}
                                {deliveryFeeOverridden ? (
                                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                                        <span className="text-amber-700 dark:text-amber-400">
                                            {t.venue.createOrderDeliveryFeeManualHint}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => setDeliveryFeeOverridden(false)}
                                            className="font-medium text-rose-600 underline-offset-2 hover:underline dark:text-rose-400"
                                        >
                                            {t.venue.createOrderDeliveryFeeUseAuto}
                                        </button>
                                    </div>
                                ) : null}
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-zinc-600 dark:text-zinc-400">{t.venue.createOrderTotal}</span>
                                    <span className="text-base font-semibold tabular-nums">
                                        {interp(t.venue.editFulfillmentNewTotal, {
                                            amount: moneyLabel(newTotalCents),
                                        })}
                                    </span>
                                </div>
                            </div>
                            <div
                                className={clsx(
                                    "flex items-start gap-3 border-t px-4 py-3.5 text-sm leading-snug",
                                    impact.tone === "refund" &&
                                        "border-sushiboss-brown/35 bg-sushiboss-brown/15 text-sushiboss-brown dark:border-red-300/25 dark:bg-sushiboss-brown/20 dark:text-red-100",
                                    impact.tone === "surcharge" &&
                                        "border-sushiboss-brown/35 bg-sushiboss-brown/15 text-sushiboss-brown dark:border-red-300/25 dark:bg-sushiboss-brown/20 dark:text-red-100",
                                    impact.tone === "same" &&
                                        "border-black/[0.06] bg-black/[0.02] text-zinc-600 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-zinc-300"
                                )}
                            >
                                <impact.Icon className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden />
                                <span>{impact.title}</span>
                            </div>
                        </section>
                    </div>

                    <div className="flex shrink-0 gap-2 border-t border-black/[0.06] px-5 py-4 dark:border-white/[0.06]">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={submitting}
                            className="h-11 flex-1 rounded-xl border border-black/[0.08] text-sm font-medium text-zinc-700 transition hover:bg-black/[0.03] disabled:opacity-50 dark:border-white/[0.08] dark:text-zinc-200 dark:hover:bg-white/[0.04]"
                        >
                            {t.common.cancel}
                        </button>
                        <button
                            type="button"
                            onClick={() => void save()}
                            disabled={!canSave}
                            className="h-11 flex-[1.4] rounded-xl bg-sushiboss-brown text-sm font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-50 dark:bg-sushiboss-brown"
                        >
                            {submitting ? t.venue.editFulfillmentSaving : t.venue.editFulfillmentSave}
                        </button>
                    </div>
            </div>
        </div>,
        document.body
    )
}

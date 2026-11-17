"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Combobox, ComboboxButton, ComboboxInput, ComboboxOption, ComboboxOptions } from "@headlessui/react"
import { Check, ChevronDown, X } from "lucide-react"
import clsx from "clsx"
import { fetchJSON } from "@/lib/api"
import { getLocale, normalizeLocale } from "@/lib/i18n"
import { useTranslation } from "@/lib/i18n/useTranslation"
import {
    DEFAULT_SHOP_CITY_ID,
    normalizeStoredShopCityId,
    type Locale,
    type ShopCityId,
} from "@/lib/i18n/types"
import { getOrderedLanguageOptions, type ShopLanguageOption } from "@/lib/i18n/headerLocales"
import {
    defaultCountryForCity,
    emptyDeliveryAddressForCity,
    hasGeoCoordinates,
    isDeliveryAddressComplete,
    normalizeDeliveryPayload,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"
import { countryBiasForCity, defaultLocaleForCity, mapsLanguageForLocale } from "@/lib/sushiboss/deliveryAddressLocale"
import { geocodeDeliveryAddress } from "@/lib/sushiboss/geocodeAddress"
import { DeliveryAddressFormFields } from "@/components/sushiboss/DeliveryAddressFormFields"
import { VenueDraftLineCard } from "@/components/sushiboss/VenueDraftLineCard"
import { calculateDeliveryQuote } from "@/lib/sushiboss/deliveryQuote"
import { getCityCurrency } from "@/lib/sushiboss/deliveryZoneRules"
import { getShopBranch, getDefaultBranchIdForCity, isShopBranchId } from "@/lib/sushiboss/shopBranches"
import { ShopFulfillmentPicker, desiredReadyAtIso } from "@/components/sushiboss/ShopFulfillmentPicker"
import {
    pickupAddressFromBranch,
    type ShopFulfillmentChannel,
    type ShopFulfillmentTiming,
} from "@/lib/sushiboss/shopFulfillmentSchedule"
import { fetchShopCatalog, formatCzkFromCents, productDisplayName, type ShopProductApi } from "@/lib/sushiboss/shopApi"
import { staffSearchProducts, staffDisplayLocaleForQuery } from "@/lib/sushiboss/shopCatalogView"
import {
    createVenuePhoneOrder,
    lookupVenueCustomerByPhone,
    type VenueCustomerLookupApi,
} from "@/lib/sushiboss/shopVenueOrderActions"
import type { ShopCollectOnDeliveryMethod } from "@/lib/sushiboss/shopPaymentMethods"
import { cashChangeDueCents, parseCzkInputToCents } from "@/lib/sushiboss/shopCashChange"
import { shopOrderTotalCents } from "@/lib/sushiboss/shopCheckoutTotals"
import {
    validatePromoCode,
    type PromoInvalidReason,
    type ShopPromoDiscountType,
    type ValidatePromoCodeResponse,
} from "@/lib/sushiboss/shopPromoCode"
import {
    normalizePromoInvalidReason,
    resolveVenueCheckoutErrorMessage,
    shopFulfillmentScheduleErrorMessage,
    venuePromoInvalidReasonMessage,
} from "@/lib/sushiboss/shopPromoCodeMessages"
import {
    addOrMergeVenueDraftLine,
    changeVenueDraftQty,
    removeVenueDraftLine,
    setVenueDraftOptionQuantity,
    toVenueOrderLineInput,
    venueDraftLinesSubtotalCents,
    venueDraftOptionsSignature,
    type VenueDraftOrderLine,
} from "@/lib/sushiboss/venueDraftOrderLines"
import { resolveStaffAllowedOptionIds } from "@/lib/sushiboss/shopProductOptions"
import { useVenueProductOptions } from "@/lib/sushiboss/useVenueProductOptions"
import type { CategoryId } from "@/components/sushiboss/CategoryRail"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

const VENUE_CATALOG_CATEGORIES: CategoryId[] = [
    "sets",
    "fishDogs",
    "rolls",
    "sushi",
    "burgers",
    "drinks",
    "extras",
]

const FIELD_CLS =
    "h-10 w-full rounded-xl border border-black/10 bg-white/90 px-3 text-base text-zinc-900 outline-none transition focus:border-rose-500/50 focus:ring-0 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 sm:text-sm"

const SUMMARY_DELIVERY_INPUT_CLS =
    "h-8 w-[5.5rem] rounded-lg border border-black/10 bg-white px-2 text-right text-sm tabular-nums text-zinc-900 outline-none transition focus:border-rose-500/50 dark:border-white/15 dark:bg-white/5 dark:text-zinc-100"

const PAYMENT_RADIO_CLS = "h-4 w-4 shrink-0 cursor-pointer accent-sushiboss-brown"

const PAYMENT_OPTION_CLS = (active: boolean) =>
    clsx(
        "flex min-h-[3.25rem] cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition sm:p-3",
        active
            ? "border-sushiboss-brown/50 bg-sushiboss-brown/10 dark:border-red-300/40 dark:bg-sushiboss-brown/15"
            : "border-black/10 hover:border-black/20 hover:bg-black/[0.02] dark:border-white/10 dark:hover:border-white/20 dark:hover:bg-white/[0.03]"
    )

type VenueCreateOrderDialogProps = {
    open: boolean
    onClose: () => void
    onCreated: (orderId: string) => void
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

type CreateOrderSubmitButtonProps = {
    label: string
    submittingLabel: string
    blockReason: string | null
    submitting: boolean
    onSubmit: () => void
}

/**
 * Submit button that disables itself when the order can't be created and
 * shows a cursor-following tooltip explaining the first blocking reason.
 * Mouse-tracking state lives in this component so the parent dialog does
 * not re-render on every mousemove.
 */
function CreateOrderSubmitButton({
    label,
    submittingLabel,
    blockReason,
    submitting,
    onSubmit,
}: CreateOrderSubmitButtonProps) {
    const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null)

    const disabled = submitting || blockReason != null

    return (
        <div
            className="relative"
            onMouseMove={disabled && !submitting ? e => setTooltip({ x: e.clientX, y: e.clientY }) : undefined}
            onMouseLeave={() => setTooltip(null)}
        >
            <button
                type="button"
                onClick={() => {
                    if (!disabled) onSubmit()
                }}
                disabled={disabled}
                className="h-11 w-full rounded-xl bg-rose-600 text-sm font-semibold text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:bg-zinc-400 dark:disabled:bg-zinc-600"
            >
                {submitting ? submittingLabel : label}
            </button>
            {disabled && !submitting && blockReason && tooltip ? (
                <div
                    role="tooltip"
                    className="pointer-events-none fixed z-[400] max-w-[min(20rem,calc(100vw-1.5rem))] whitespace-pre-line rounded-lg bg-zinc-900 px-3 py-2 text-xs text-white shadow-lg ring-1 ring-black/10 dark:bg-zinc-800"
                    style={{
                        left: Math.min(
                            Math.max(12, tooltip.x + 12),
                            window.innerWidth - Math.min(320, window.innerWidth - 24) - 12
                        ),
                        top: Math.min(Math.max(12, tooltip.y + 16), window.innerHeight - 96),
                    }}
                >
                    {blockReason}
                </div>
            ) : null}
        </div>
    )
}

function resolveStaffCityId(parameters: Record<string, unknown> | null | undefined): ShopCityId {
    const raw = parameters?.shopCityId
    if (typeof raw === "string" && raw.trim()) {
        return normalizeStoredShopCityId(raw.trim())
    }
    try {
        return normalizeStoredShopCityId(localStorage.getItem("sushiboss_city"))
    } catch {
        return DEFAULT_SHOP_CITY_ID
    }
}

const PRAHA_BRANCH_IDS = new Set(["cz_praha_holesovice", "cz_praha_vrsovice"])

function resolveStaffBranchId(parameters: Record<string, unknown> | null | undefined): string | null {
    const raw = parameters?.shopBranchId
    if (typeof raw === "string" && raw.trim()) {
        return raw.trim()
    }
    // Legacy Prague staff stored their branch in shopCityId before the city/branch split.
    const cityRaw = parameters?.shopCityId
    if (typeof cityRaw === "string" && PRAHA_BRANCH_IDS.has(cityRaw.trim())) {
        return cityRaw.trim()
    }
    try {
        const stored = localStorage.getItem("sushiboss_branch")
        return stored && stored.trim() ? stored.trim() : null
    } catch {
        return null
    }
}

type CustomerLanguageComboboxProps = {
    value: Locale
    onChange: (locale: Locale) => void
    label: string
}

/**
 * Language picker for the customer spoken during the phone order. Mirrors the
 * profile menu's language dropdown (flag + native label + check on the active
 * option) but styled to sit inline as a form field next to "Кількість осіб".
 */
function CustomerLanguageCombobox({ value, onChange, label }: CustomerLanguageComboboxProps) {
    const [open, setOpen] = useState(false)
    const ref = useRef<HTMLDivElement | null>(null)
    const options = useMemo(() => getOrderedLanguageOptions(value), [value])
    const selected = options.find(opt => opt.id === value) ?? options[0]

    useEffect(() => {
        const onDoc = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
        }
        const onEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        document.addEventListener("mousedown", onDoc)
        document.addEventListener("keydown", onEsc)
        return () => {
            document.removeEventListener("mousedown", onDoc)
            document.removeEventListener("keydown", onEsc)
        }
    }, [])

    return (
        <div className={clsx("relative w-full", open && "z-30")} ref={ref}>
            <span className="mb-1 block text-xs text-zinc-500">{label} *</span>
            <button
                type="button"
                className={clsx(FIELD_CLS, "flex items-center justify-between gap-2 text-left")}
                onClick={() => setOpen(prev => !prev)}
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-label={label}
            >
                <span className="flex min-w-0 items-center gap-2">
                    <span className="text-lg leading-none shrink-0" aria-hidden="true">
                        {selected.flag}
                    </span>
                    <span className="truncate">{selected.label}</span>
                </span>
                <ChevronDown size={14} className="shrink-0 opacity-70" />
            </button>

            {open && (
                <div
                    role="listbox"
                    className="absolute left-0 top-full z-[100] mt-1 max-h-64 w-full overflow-auto rounded-xl border border-black/10 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-[#141a16]"
                >
                    {options.map((opt: ShopLanguageOption) => {
                        const active = opt.id === value
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                    onChange(opt.id)
                                    setOpen(false)
                                }}
                                className={clsx(
                                    "flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition",
                                    active
                                        ? "bg-black/5 font-medium text-zinc-900 dark:bg-white/10 dark:text-zinc-100"
                                        : "text-zinc-700 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10"
                                )}
                            >
                                <span className="text-lg leading-none shrink-0" aria-hidden="true">
                                    {opt.flag}
                                </span>
                                <span className="flex-1">{opt.label}</span>
                                {active ? <Check size={16} className="shrink-0" /> : null}
                            </button>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export function VenueCreateOrderDialog({ open, onClose, onCreated }: VenueCreateOrderDialogProps) {
    const t = useTranslation()
    const [mounted, setMounted] = useState(false)
    const [locale, setLocale] = useState<Locale>("uk")
    const [cityId, setCityId] = useState<ShopCityId>(DEFAULT_SHOP_CITY_ID)
    const [branchId, setBranchId] = useState<string | null>(null)
    const [catalog, setCatalog] = useState<ShopProductApi[]>([])
    const [catalogLoading, setCatalogLoading] = useState(false)
    const [phone, setPhone] = useState("")
    const [firstName, setFirstName] = useState("")
    const [lastName, setLastName] = useState("")
    const [address, setAddress] = useState<DeliveryAddressPayload>(() => emptyDeliveryAddressForCity(DEFAULT_SHOP_CITY_ID))
    const [partySize, setPartySize] = useState(2)
    const [customerLocale, setCustomerLocale] = useState<Locale>("uk")
    const [paymentMethod, setPaymentMethod] = useState<ShopCollectOnDeliveryMethod>("CASH_ON_DELIVERY")
    const [fulfillmentChannel, setFulfillmentChannel] = useState<ShopFulfillmentChannel>("DELIVERY")
    const [fulfillmentTiming, setFulfillmentTiming] = useState<ShopFulfillmentTiming>("asap")
    const [fulfillmentYmd, setFulfillmentYmd] = useState<string | null>(null)
    const [fulfillmentHm, setFulfillmentHm] = useState<string | null>(null)
    const [cashTenderedInput, setCashTenderedInput] = useState("")
    const [lines, setLines] = useState<VenueDraftOrderLine[]>([])
    const [expandedDraftId, setExpandedDraftId] = useState<string | null>(null)
    const [autoExpandDraftId, setAutoExpandDraftId] = useState<string | null>(null)
    const [productQuery, setProductQuery] = useState("")
    const [deliveryFeeInput, setDeliveryFeeInput] = useState("0")
    const [deliveryFeeOverridden, setDeliveryFeeOverridden] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [lookupStatus, setLookupStatus] = useState<"idle" | "searching" | "found" | "notfound">("idle")
    const [lookupResult, setLookupResult] = useState<VenueCustomerLookupApi | null>(null)
    const [promoInput, setPromoInput] = useState("")
    const [promoState, setPromoState] = useState<"idle" | "validating" | "valid" | "invalid">("idle")
    const [appliedPromo, setAppliedPromo] = useState<{
        code: string
        discountType: ShopPromoDiscountType
        discountCents: number
        description: string
    } | null>(null)
    const [promoInvalidReason, setPromoInvalidReason] = useState<PromoInvalidReason | null>(null)
    const promoError = useMemo(() => {
        if (promoState !== "invalid") return null
        return venuePromoInvalidReasonMessage(promoInvalidReason, t.venue)
    }, [promoState, promoInvalidReason, t.venue])
    const promoApplyToken = useRef(0)
    const promoInputRef = useRef<HTMLInputElement>(null)
    const phoneInputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        if (open) {
            const id = window.setTimeout(() => phoneInputRef.current?.focus(), 50)
            return () => window.clearTimeout(id)
        }
    }, [open])

    useEffect(() => {
        setMounted(true)
    }, [])

    useEffect(() => {
        const sync = () => setLocale(getLocale())
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    const resetForm = useCallback((nextCityId: ShopCityId) => {
        setPhone("")
        setFirstName("")
        setLastName("")
        setAddress(emptyDeliveryAddressForCity(nextCityId))
        setPartySize(2)
        setCustomerLocale(defaultLocaleForCity(nextCityId))
        setPaymentMethod("CASH_ON_DELIVERY")
        setCashTenderedInput("")
        setLines([])
        setExpandedDraftId(null)
        setProductQuery("")
        setDeliveryFeeInput("0")
        setDeliveryFeeOverridden(false)
        setError(null)
        setLookupStatus("idle")
        setLookupResult(null)
        setPromoInput("")
        setPromoState("idle")
        setAppliedPromo(null)
        setPromoInvalidReason(null)
    }, [])

    useEffect(() => {
        if (!open) return
        let cancelled = false
        ;(async () => {
            try {
                const me = await fetchJSON<{ parameters?: Record<string, unknown> }>(`${API_BASE}/api/v1/users/me`)
                if (cancelled) return
                const staffCity = resolveStaffCityId(me.parameters)
                setCityId(staffCity)
                setBranchId(resolveStaffBranchId(me.parameters))
                resetForm(staffCity)
            } catch {
                if (!cancelled) resetForm(DEFAULT_SHOP_CITY_ID)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [open, resetForm])

    useEffect(() => {
        if (!open) return
        let cancelled = false
        setCatalogLoading(true)
        ;(async () => {
            try {
                const buckets = await Promise.all(
                    VENUE_CATALOG_CATEGORIES.map(category => fetchShopCatalog(cityId, category))
                )
                if (cancelled) return
                const merged: ShopProductApi[] = []
                const seen = new Set<string>()
                for (const bucket of buckets) {
                    for (const product of bucket) {
                        if (!product.active || seen.has(product.id)) continue
                        seen.add(product.id)
                        merged.push(product)
                    }
                }
                merged.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
                setCatalog(merged)
            } catch {
                if (!cancelled) setCatalog([])
            } finally {
                if (!cancelled) setCatalogLoading(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [cityId, open])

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

    // Debounced account lookup by phone to pre-fill customer fields and show
    // the account-status / eligibility badge (green / yellow / red).
    useEffect(() => {
        if (!open) return
        const trimmed = phone.trim()
        const digits = trimmed.replace(/\D/g, "")
        if (digits.length < 9) {
            setLookupStatus("idle")
            setLookupResult(null)
            return
        }
        let cancelled = false
        setLookupStatus("searching")
        const handle = setTimeout(() => {
            ;(async () => {
                try {
                    const found = await lookupVenueCustomerByPhone(trimmed)
                    if (cancelled) return
                    setLookupResult(found)
                    if (found.accountStatus === "COMPLETE") {
                        setLookupStatus("found")
                    } else {
                        setLookupStatus("notfound")
                    }
                    if (found.firstName) setFirstName(found.firstName)
                    if (found.lastName) setLastName(found.lastName)
                    if (found.locale) {
                        const normalized = normalizeLocale(found.locale)
                        if (normalized) setCustomerLocale(normalized)
                    }
                    const primary = found.addressBook?.profileAddress
                    if (primary) {
                        const prefilled = normalizeDeliveryPayload({
                            ...primary,
                            country: primary.country || defaultCountryForCity(cityId),
                        })
                        setAddress(prefilled)
                        // Legacy saved addresses may have no geo coordinates, in
                        // which case the delivery quote stays at 0 (no_coords).
                        // Geocode the structured address so the fee auto-calculates.
                        if (!hasGeoCoordinates(prefilled) && prefilled.line1.trim() && prefilled.city.trim()) {
                            try {
                                const coords = await geocodeDeliveryAddress(
                                    prefilled,
                                    countryBiasForCity(cityId),
                                    mapsLanguageForLocale(locale)
                                )
                                if (cancelled || !coords) return
                                setAddress(prev =>
                                    normalizeDeliveryPayload({
                                        ...prev,
                                        latitude: coords.latitude,
                                        longitude: coords.longitude,
                                    })
                                )
                            } catch {
                                // geocoding is best-effort; leave address as-is
                            }
                        }
                    }
                } catch {
                    if (!cancelled) {
                        setLookupStatus("idle")
                        setLookupResult(null)
                    }
                }
            })()
        }, 450)
        return () => {
            cancelled = true
            clearTimeout(handle)
        }
    }, [phone, open, cityId, locale])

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

    const filteredProducts = useMemo(() => {
        if (!productQuery.trim()) return catalog.slice(0, 40)
        return staffSearchProducts(catalog, productQuery, "featured").slice(0, 40)
    }, [catalog, productQuery])

    const displayLocaleByProductId = useMemo(() => {
        const map: Record<string, Locale> = {}
        for (const product of filteredProducts) {
            map[product.id] = staffDisplayLocaleForQuery(product, productQuery, locale)
        }
        return map
    }, [filteredProducts, productQuery, locale])

    const lineOptionProductIds = useMemo(
        () => lines.filter(line => line.allowedOptionIds.length > 0).map(line => line.productId),
        [lines]
    )
    const { optionsByProductId, loadOptions, isLoading: isLineOptionsLoading } = useVenueProductOptions(
        cityId,
        lineOptionProductIds
    )

    useEffect(() => {
        if (!autoExpandDraftId) return
        setExpandedDraftId(autoExpandDraftId)
        setAutoExpandDraftId(null)
    }, [autoExpandDraftId, lines])

    const optionProductsById = useMemo(() => {
        const map = new Map<string, ShopProductApi>()
        for (const product of catalog) map.set(product.id, product)
        for (const options of Object.values(optionsByProductId)) {
            for (const option of options) map.set(option.id, option)
        }
        return map
    }, [catalog, optionsByProductId])

    const subtotalCents = useMemo(
        () => venueDraftLinesSubtotalCents(lines, optionProductsById),
        [lines, optionProductsById]
    )

    const pickupBranch = useMemo(() => {
        const id = isShopBranchId(branchId) ? branchId : getDefaultBranchIdForCity(cityId)
        return getShopBranch(id)
    }, [branchId, cityId])

    const deliveryQuote = useMemo(() => {
        if (fulfillmentChannel === "PICKUP") {
            return {
                status: "ok" as const,
                deliveryFeeCents: 0,
            }
        }
        return calculateDeliveryQuote(cityId, subtotalCents, normalizeDeliveryPayload(address))
    }, [address, cityId, subtotalCents, fulfillmentChannel])

    const quotedDeliveryFeeCents =
        deliveryQuote.status === "ok" ? deliveryQuote.deliveryFeeCents : 0

    useEffect(() => {
        if (deliveryFeeOverridden) return
        setDeliveryFeeInput(formatDeliveryFeeInputFromCents(quotedDeliveryFeeCents))
    }, [deliveryFeeOverridden, quotedDeliveryFeeCents])

    const deliveryFeeCentsForTotal = deliveryFeeOverridden
        ? parseDeliveryFeeCents(deliveryFeeInput)
        : quotedDeliveryFeeCents
    const discountCents = appliedPromo?.discountCents ?? 0
    const totalCents = shopOrderTotalCents(subtotalCents, deliveryFeeCentsForTotal, discountCents)

    const runPromoValidation = useCallback(
        async (code: string): Promise<ValidatePromoCodeResponse | null> => {
            const token = ++promoApplyToken.current
            setPromoState("validating")
            setPromoInvalidReason(null)
            try {
                const res = await validatePromoCode({
                    code,
                    cityId,
                    branchId: branchId ?? undefined,
                    subtotalCents,
                    deliveryFeeCents: deliveryFeeCentsForTotal,
                })
                if (token !== promoApplyToken.current) return null
                return res
            } catch {
                if (token !== promoApplyToken.current) return null
                return { valid: false, discountCents: 0 } as ValidatePromoCodeResponse
            }
        },
        [cityId, branchId, subtotalCents, deliveryFeeCentsForTotal]
    )

    const applyPromo = useCallback(async () => {
        const code = promoInput.trim()
        if (!code) {
            setAppliedPromo(null)
            setPromoState("idle")
            setPromoInvalidReason(null)
            promoInputRef.current?.blur()
            return
        }
        const res = await runPromoValidation(code)
        promoInputRef.current?.blur()
        if (!res) return
        if (res.valid && res.discountCents > 0) {
            setAppliedPromo({
                code: code.toUpperCase(),
                discountType: res.discountType ?? "FIXED_CENTS",
                discountCents: res.discountCents,
                description:
                    res.discountType === "FREE_DELIVERY"
                        ? t.venue.createOrderPromoFreeDelivery
                        : "",
            })
            setPromoState("valid")
            setPromoInvalidReason(null)
        } else {
            setAppliedPromo(null)
            setPromoState("invalid")
            setPromoInvalidReason(normalizePromoInvalidReason(res.reason))
        }
    }, [promoInput, runPromoValidation, t.venue.createOrderPromoFreeDelivery])

    const removePromo = useCallback(() => {
        ++promoApplyToken.current
        setAppliedPromo(null)
        setPromoState("idle")
        setPromoInvalidReason(null)
        setPromoInput("")
    }, [])

    useEffect(() => {
        if (!appliedPromo) return
        const token = setTimeout(async () => {
            const res = await runPromoValidation(appliedPromo.code)
            if (!res) return
            if (res.valid && res.discountCents > 0) {
                setAppliedPromo(prev =>
                    prev
                        ? {
                              ...prev,
                              discountCents: res.discountCents,
                              discountType: res.discountType ?? prev.discountType,
                              description:
                                  res.discountType === "FREE_DELIVERY"
                                      ? t.venue.createOrderPromoFreeDelivery
                                      : prev.description,
                          }
                        : prev
                )
                setPromoState("valid")
                setPromoInvalidReason(null)
            } else {
                setAppliedPromo(null)
                setPromoState("invalid")
                setPromoInvalidReason(normalizePromoInvalidReason(res.reason))
            }
        }, 500)
        return () => clearTimeout(token)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subtotalCents, deliveryFeeCentsForTotal])

    // First reason (if any) that prevents the order from being created. Mirrors
    // the early-return checks in `submit` so the button can be disabled up-front
    // and a hover tooltip can explain why.
    const blockReason = useMemo<string | null>(() => {
        if (!phone.trim()) return t.venue.createOrderPhoneRequired
        if (lookupResult && !lookupResult.orderEligible) return t.venue.createOrderBlockedTitle
        if (fulfillmentTiming === "scheduled" && (!fulfillmentYmd || !fulfillmentHm)) {
            return t.venue.createOrderSlotRequired
        }
        if (fulfillmentChannel === "DELIVERY" && !isDeliveryAddressComplete(address)) {
            return t.venue.createOrderAddressRequired
        }
        if (lines.length === 0) return t.venue.createOrderItemsRequired
        if (paymentMethod === "CASH_ON_DELIVERY") {
            const parsed = parseCzkInputToCents(cashTenderedInput)
            if (parsed == null) return t.venue.createOrderCashTenderedRequired
            if (parsed < totalCents) return t.venue.createOrderCashTenderedTooLow
        }
        return null
    }, [
        address,
        cashTenderedInput,
        fulfillmentChannel,
        fulfillmentHm,
        fulfillmentTiming,
        fulfillmentYmd,
        lines.length,
        lookupResult,
        paymentMethod,
        phone,
        t.venue,
        totalCents,
    ])

    const reenableAutoDeliveryFee = useCallback(() => {
        setDeliveryFeeOverridden(false)
        setDeliveryFeeInput(formatDeliveryFeeInputFromCents(quotedDeliveryFeeCents))
    }, [quotedDeliveryFeeCents])

    const addProduct = useCallback(
        (product: ShopProductApi) => {
            const allowedOptionIds = resolveStaffAllowedOptionIds(product)
            void loadOptions(product.id)
            setLines(prev => {
                const next = addOrMergeVenueDraftLine(prev, {
                    productId: product.id,
                    name: productDisplayName(product, displayLocaleByProductId[product.id] ?? locale),
                    unitPriceCents: product.priceCents,
                    allowedOptionIds,
                    selectedOptions: [],
                })
                if (allowedOptionIds.length > 0) {
                    const added = next.find(
                        line =>
                            line.productId === product.id &&
                            venueDraftOptionsSignature(line.selectedOptions) ===
                                venueDraftOptionsSignature([])
                    )
                    if (added) setAutoExpandDraftId(added.draftId)
                }
                return next
            })
            setProductQuery("")
        },
        [displayLocaleByProductId, loadOptions, locale]
    )

    const changeQty = useCallback((draftId: string, delta: number) => {
        setLines(prev => changeVenueDraftQty(prev, draftId, delta))
    }, [])

    const removeLine = useCallback((draftId: string) => {
        setLines(prev => removeVenueDraftLine(prev, draftId))
        setExpandedDraftId(prev => (prev === draftId ? null : prev))
    }, [])

    const setOptionQuantity = useCallback(
        (draftId: string, optionProductId: string, groupId: string, quantity: number) => {
            setLines(prev => setVenueDraftOptionQuantity(prev, draftId, optionProductId, groupId, quantity))
        },
        []
    )

    const submit = useCallback(async () => {
        setError(null)
        if (!phone.trim()) {
            setError(t.venue.createOrderPhoneRequired)
            return
        }
        if (lookupResult && !lookupResult.orderEligible) {
            setError(t.venue.createOrderBlockedTitle)
            return
        }
        if (fulfillmentTiming === "scheduled" && (!fulfillmentYmd || !fulfillmentHm)) {
            setError(t.venue.createOrderSlotRequired)
            return
        }
        if (fulfillmentChannel === "DELIVERY" && !isDeliveryAddressComplete(address)) {
            setError(t.venue.createOrderAddressRequired)
            return
        }
        const normalizedPartySize = Math.min(99, Math.max(1, Math.floor(partySize) || 1))
        if (lines.length === 0) {
            setError(t.venue.createOrderItemsRequired)
            return
        }

        let cashTenderedCents: number | undefined
        if (paymentMethod === "CASH_ON_DELIVERY") {
            const parsed = parseCzkInputToCents(cashTenderedInput)
            if (parsed == null) {
                setError(t.venue.createOrderCashTenderedRequired)
                return
            }
            if (parsed < totalCents) {
                setError(t.venue.createOrderCashTenderedTooLow)
                return
            }
            cashTenderedCents = parsed
        }

        setSubmitting(true)
        try {
            const created = await createVenuePhoneOrder({
                customerPhone: phone.trim(),
                customerFirstName: firstName.trim() || undefined,
                customerLastName: lastName.trim() || undefined,
                partySize: normalizedPartySize,
                deliveryFeeCents: fulfillmentChannel === "PICKUP" ? 0 : deliveryFeeCentsForTotal,
                paymentMethod,
                cashTenderedCents,
                customerLocale,
                fulfillmentChannel,
                ...(desiredReadyAtIso(fulfillmentTiming, cityId, fulfillmentYmd, fulfillmentHm)
                    ? {
                          desiredReadyAt: desiredReadyAtIso(
                              fulfillmentTiming,
                              cityId,
                              fulfillmentYmd,
                              fulfillmentHm
                          ),
                      }
                    : {}),
                deliveryAddress:
                    fulfillmentChannel === "PICKUP"
                        ? pickupAddressFromBranch(pickupBranch)
                        : normalizeDeliveryPayload(address),
                lines: lines.map(toVenueOrderLineInput),
                ...(appliedPromo ? { promoCode: appliedPromo.code } : {}),
            })
            onCreated(created.id)
            onClose()
        } catch (e: unknown) {
            const mapped = shopFulfillmentScheduleErrorMessage(
                e instanceof Error ? e.message : "",
                t.shop
            )
            setError(mapped ?? resolveVenueCheckoutErrorMessage(e, t.venue, t.venue.createOrderFailed))
        } finally {
            setSubmitting(false)
        }
    }, [
        address,
        appliedPromo,
        cashTenderedInput,
        cityId,
        customerLocale,
        deliveryFeeCentsForTotal,
        firstName,
        fulfillmentChannel,
        fulfillmentHm,
        fulfillmentTiming,
        fulfillmentYmd,
        lastName,
        lines,
        lookupResult,
        onClose,
        onCreated,
        partySize,
        paymentMethod,
        phone,
        pickupBranch,
        t.shop,
        t.venue,
        totalCents,
    ])

    if (!open || !mounted) return null

    return createPortal(
        <div className="fixed inset-0 z-[150] flex items-end justify-center sm:items-center">
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={() => {
                    if (!submitting) onClose()
                }}
                aria-hidden
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="venue-create-order-title"
                className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-black/10 bg-zinc-100 shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:mx-4 sm:rounded-2xl"
            >
                <div className="flex items-start justify-between gap-3 border-b border-black/10 px-5 py-4 dark:border-white/10">
                    <div>
                        <h2
                            id="venue-create-order-title"
                            className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust"
                        >
                            {t.venue.createOrderDialogTitle}
                        </h2>
                        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                            {t.venue.createOrderDialogDescription}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-lg p-2 text-zinc-500 transition hover:bg-black/5 hover:text-zinc-800 disabled:opacity-50 dark:hover:bg-white/10 dark:hover:text-zinc-200"
                        aria-label={t.common.close}
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
                    {error ? <p className="text-sm text-rose-600">{error}</p> : null}

                    <section className="space-y-3">
                        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                            {t.venue.createOrderCustomerSection}
                        </h3>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <label className="block sm:col-span-3">
                                <span className="mb-1 block text-xs text-zinc-500">{t.venue.createOrderPhone} *</span>
                                <input
                                    ref={phoneInputRef}
                                    type="tel"
                                    value={phone}
                                    onChange={e => setPhone(e.target.value)}
                                    placeholder={t.venue.createOrderPhonePlaceholder}
                                    className={FIELD_CLS}
                                    autoComplete="tel"
                                />
                                {lookupStatus === "searching" ? (
                                    <span className="mt-1 block text-xs text-zinc-500">
                                        {t.venue.createOrderLookupSearching}
                                    </span>
                                ) : lookupResult ? (
                                    lookupResult.orderEligible ? (
                                        <span
                                            className={clsx(
                                                "mt-1 block rounded-md px-2 py-1 text-xs",
                                                lookupResult.accountStatus === "COMPLETE"
                                                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                                    : "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                            )}
                                        >
                                            {lookupResult.accountStatus === "COMPLETE"
                                                ? t.venue.createOrderAccountStatusComplete
                                                : lookupResult.accountStatus === "PHONE_ONLY"
                                                  ? t.venue.createOrderAccountStatusPhoneOnly
                                                  : t.venue.createOrderAccountStatusNone}
                                        </span>
                                    ) : (
                                        <span className="mt-1 block rounded-md bg-rose-500/10 px-2 py-1 text-xs text-rose-700 dark:text-rose-400">
                                            <span className="font-semibold">{t.venue.createOrderBlockedTitle}.</span>{" "}
                                            {lookupResult.blockReason === "PAYMENT_ISSUE"
                                                ? t.venue.createOrderBlockedPaymentIssue
                                                : lookupResult.blockReason === "UNPAID_DELIVERY_BAN"
                                                  ? t.venue.createOrderBlockedBan.replace(
                                                        "{days}",
                                                        String(lookupResult.banDaysLeft ?? 0)
                                                    )
                                                  : lookupResult.blockReason === "OUTSTANDING_COLLECT_ON_DELIVERY"
                                                    ? t.venue.createOrderBlockedOutstanding
                                                    : t.venue.createOrderBlockedDeliveredUnpaid}
                                        </span>
                                    )
                                ) : null}
                            </label>
                            <label className="block">
                                <span className="mb-1 block text-xs text-zinc-500">{t.venue.createOrderFirstName}</span>
                                <input
                                    type="text"
                                    value={firstName}
                                    onChange={e => setFirstName(e.target.value)}
                                    className={FIELD_CLS}
                                />
                            </label>
                            <label className="block sm:col-span-2">
                                <span className="mb-1 block text-xs text-zinc-500">{t.venue.createOrderLastName}</span>
                                <input
                                    type="text"
                                    value={lastName}
                                    onChange={e => setLastName(e.target.value)}
                                    className={FIELD_CLS}
                                />
                            </label>
                            <div className="block sm:col-span-3">
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div>
                                        <CustomerLanguageCombobox
                                            value={customerLocale}
                                            onChange={setCustomerLocale}
                                            label={t.venue.customerLanguageLabel}
                                        />
                                        <p className="mt-1 text-xs text-zinc-500">{t.venue.createOrderCustomerLanguageHint}</p>
                                    </div>
                                    <label className="block">
                                        <span className="mb-1 block text-xs text-zinc-500">{t.venue.createOrderPartySize} *</span>
                                        <input
                                            type="number"
                                            min={1}
                                            max={99}
                                            value={partySize}
                                            onChange={e => setPartySize(Number(e.target.value))}
                                            className={FIELD_CLS}
                                        />
                                        <p className="mt-1 text-xs text-zinc-500">{t.venue.createOrderPartySizeHint}</p>
                                    </label>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <ShopFulfillmentPicker
                            cityId={cityId}
                            locale={locale}
                            channel={fulfillmentChannel}
                            timing={fulfillmentTiming}
                            selectedYmd={fulfillmentYmd}
                            selectedHm={fulfillmentHm}
                            pickupAddressLine={
                                fulfillmentChannel === "PICKUP" ? pickupBranch.addressLine : null
                            }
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
                            onChannelChange={next => {
                                setFulfillmentChannel(next)
                                if (next === "PICKUP") {
                                    setDeliveryFeeOverridden(false)
                                    setDeliveryFeeInput("0")
                                }
                            }}
                            onTimingChange={setFulfillmentTiming}
                            onSlotChange={(ymd, hm) => {
                                setFulfillmentYmd(ymd)
                                setFulfillmentHm(hm || null)
                            }}
                        />
                    </section>

                    {fulfillmentChannel === "DELIVERY" ? (
                    <section className="space-y-3">
                        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                            {t.venue.deliveryAddressSection}
                        </h3>
                        <DeliveryAddressFormFields
                            value={address}
                            onChange={setAddress}
                            labels={deliveryAddressLabels}
                            countryBias={countryBiasForCity(cityId)}
                            mapsLanguage={mapsLanguageForLocale(locale)}
                        />
                    </section>
                    ) : null}

                    <section className="space-y-3">
                        <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                            {t.venue.createOrderItemsSection}
                        </h3>
                        <Combobox
                            value={null}
                            onChange={(product: ShopProductApi | null) => {
                                if (product) addProduct(product)
                            }}
                            immediate
                        >
                            <div className="relative">
                                <ComboboxInput
                                    className={FIELD_CLS}
                                    placeholder={t.venue.createOrderSearchProductPlaceholder}
                                    displayValue={() => productQuery}
                                    onChange={e => setProductQuery(e.target.value)}
                                />
                                <ComboboxButton className="absolute inset-y-0 right-0 px-3 text-xs text-zinc-500">
                                    {catalogLoading ? t.common.loading : t.venue.createOrderSearchProduct}
                                </ComboboxButton>
                                <ComboboxOptions className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-black/10 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-[#141a16]">
                                    {filteredProducts.length === 0 ? (
                                        <div className="px-3 py-2 text-sm text-zinc-500">{t.venue.createOrderNoProducts}</div>
                                    ) : (
                                        filteredProducts.map(product => (
                                            <ComboboxOption
                                                key={product.id}
                                                value={product}
                                                className="cursor-pointer px-3 py-2 text-sm text-zinc-700 data-[focus]:bg-rose-500/10 data-[focus]:text-zinc-900 data-[focus]:outline-none dark:text-zinc-300 dark:data-[focus]:text-zinc-100"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <span>{productDisplayName(product, displayLocaleByProductId[product.id] ?? locale)}</span>
                                                    <span className="shrink-0 text-xs text-zinc-500">
                                                        {formatCzkFromCents(product.priceCents)}
                                                    </span>
                                                </div>
                                            </ComboboxOption>
                                        ))
                                    )}
                                </ComboboxOptions>
                            </div>
                        </Combobox>

                        {lines.length > 0 ? (
                            <div className="space-y-2">
                                {lines.map(line => (
                                    <VenueDraftLineCard
                                        key={line.draftId}
                                        line={line}
                                        catalog={catalog}
                                        optionProducts={optionsByProductId[line.productId] ?? []}
                                        optionsLoading={isLineOptionsLoading(line.productId)}
                                        supportsAddons={line.allowedOptionIds.length > 0}
                                        locale={locale}
                                        expanded={expandedDraftId === line.draftId}
                                        onToggleExpanded={() =>
                                            setExpandedDraftId(prev =>
                                                prev === line.draftId ? null : line.draftId
                                            )
                                        }
                                        onChangeQty={delta => changeQty(line.draftId, delta)}
                                        onSetOptionQuantity={(optionProductId, groupId, quantity) =>
                                            setOptionQuantity(line.draftId, optionProductId, groupId, quantity)
                                        }
                                        onRemove={() => removeLine(line.draftId)}
                                        removeLabel={t.venue.createOrderRemoveLine}
                                        priceHint="timesQty"
                                    />
                                ))}
                            </div>
                        ) : null}
                    </section>

                    <section className="space-y-4">
                        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white/70 shadow-sm dark:border-white/10 dark:bg-white/[0.04]">
                            <div className="space-y-2.5 px-4 py-3.5">
                                <div className="flex items-center justify-between gap-3 text-sm">
                                    <span className="text-zinc-600 dark:text-zinc-400">
                                        {t.venue.createOrderSubtotal}
                                    </span>
                                    <span className="tabular-nums font-medium text-zinc-900 dark:text-zinc-100">
                                        {formatCzkFromCents(subtotalCents)}
                                    </span>
                                </div>
                                {fulfillmentChannel === "DELIVERY" ? (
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
                                            onClick={reenableAutoDeliveryFee}
                                            className="font-medium text-rose-600 underline-offset-2 hover:underline dark:text-rose-400"
                                        >
                                            {t.venue.createOrderDeliveryFeeUseAuto}
                                        </button>
                                    </div>
                                ) : null}
                                {appliedPromo ? (
                                    <div className="flex items-center justify-between gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                                        <span className="flex min-w-0 items-center gap-2">
                                            <span className="truncate">
                                                {t.venue.createOrderPromoLabel} ({appliedPromo.code})
                                            </span>
                                            <button
                                                type="button"
                                                onClick={removePromo}
                                                className="shrink-0 rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 hover:text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25 dark:hover:text-rose-200"
                                            >
                                                {t.venue.createOrderPromoRemove}
                                            </button>
                                        </span>
                                        <span className="shrink-0 tabular-nums font-medium text-zinc-900 dark:text-zinc-100">
                                            −{formatCzkFromCents(appliedPromo.discountCents)}
                                        </span>
                                    </div>
                                ) : null}
                            </div>
                            <div className="flex items-center justify-between border-t border-black/10 bg-black/[0.02] px-4 py-3.5 dark:border-white/10 dark:bg-white/[0.02]">
                                <span className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                                    {t.venue.createOrderTotal}
                                </span>
                                <span className="text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                                    {formatCzkFromCents(totalCents)}
                                </span>
                            </div>
                        </div>

                        {!appliedPromo ? (
                            <div className="rounded-2xl border border-black/10 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                                <label className="block">
                                    <span className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                        {t.venue.createOrderPromoLabel}
                                    </span>
                                    <div className="flex gap-2">
                                        <input
                                            ref={promoInputRef}
                                            type="text"
                                            value={promoInput}
                                            onChange={e => {
                                                setPromoInput(e.target.value)
                                                if (promoState !== "idle") {
                                                    setPromoState("idle")
                                                    setPromoInvalidReason(null)
                                                }
                                            }}
                                            onKeyDown={e => {
                                                if (e.key === "Enter") {
                                                    e.preventDefault()
                                                    void applyPromo()
                                                }
                                            }}
                                            placeholder={t.venue.createOrderPromoPlaceholder}
                                            className="h-11 min-w-0 flex-1 rounded-xl border border-black/10 bg-white/90 px-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-sushiboss-brown focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => void applyPromo()}
                                            disabled={!promoInput.trim() || promoState === "validating"}
                                            className="h-10 shrink-0 rounded-xl border border-sushiboss-brown/50 bg-sushiboss-brown/10 px-4 text-sm font-semibold text-sushiboss-brown transition hover:bg-sushiboss-brown/20 disabled:opacity-50 dark:border-red-300/40 dark:text-red-200/95 dark:hover:bg-sushiboss-brown/20"
                                        >
                                            {promoState === "validating"
                                                ? t.venue.createOrderPromoApplying
                                                : t.venue.createOrderPromoApply}
                                        </button>
                                    </div>
                                </label>
                                {promoState === "invalid" && promoError ? (
                                    <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">{promoError}</p>
                                ) : null}
                            </div>
                        ) : null}

                        <div className="rounded-2xl border border-black/10 bg-white/50 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                                {t.venue.createOrderPaymentHint}
                            </p>
                            <div className="grid gap-2 sm:grid-cols-2">
                                <label className={PAYMENT_OPTION_CLS(paymentMethod === "TERMINAL_ON_DELIVERY")}>
                                    <input
                                        type="radio"
                                        name="venue-pay"
                                        checked={paymentMethod === "TERMINAL_ON_DELIVERY"}
                                        onChange={() => setPaymentMethod("TERMINAL_ON_DELIVERY")}
                                        className={PAYMENT_RADIO_CLS}
                                    />
                                    <span className="min-w-0 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                        {fulfillmentChannel === "PICKUP"
                                            ? t.venue.createOrderPayTerminalPickup
                                            : t.venue.createOrderPayTerminal}
                                    </span>
                                </label>
                                <label className={PAYMENT_OPTION_CLS(paymentMethod === "CASH_ON_DELIVERY")}>
                                    <input
                                        type="radio"
                                        name="venue-pay"
                                        checked={paymentMethod === "CASH_ON_DELIVERY"}
                                        onChange={() => setPaymentMethod("CASH_ON_DELIVERY")}
                                        className={PAYMENT_RADIO_CLS}
                                    />
                                    <span className="min-w-0 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                                        {fulfillmentChannel === "PICKUP"
                                            ? t.venue.createOrderPayCashPickup
                                            : t.venue.createOrderPayCash}
                                    </span>
                                </label>
                            </div>
                            {paymentMethod === "CASH_ON_DELIVERY" ? (
                                <div className="mt-4 space-y-2 border-t border-black/10 pt-4 dark:border-white/10">
                                    <label className="block">
                                        <span className="mb-1 block text-xs text-zinc-500">
                                            {t.venue.createOrderCashTenderedLabel.replace(
                                                "{currency}",
                                                getCityCurrency(cityId)
                                            )}
                                        </span>
                                        <input
                                            type="text"
                                            inputMode="decimal"
                                            value={cashTenderedInput}
                                            onChange={e => {
                                                setError(null)
                                                setCashTenderedInput(e.target.value)
                                            }}
                                            className={FIELD_CLS}
                                            placeholder="1000"
                                        />
                                    </label>
                                    <p className="text-xs text-zinc-500">{t.venue.createOrderCashTenderedHint}</p>
                                    {(() => {
                                        const parsed = parseCzkInputToCents(cashTenderedInput)
                                        if (parsed == null) return null
                                        if (parsed < totalCents) {
                                            return (
                                                <p className="text-xs text-rose-600">
                                                    {t.venue.createOrderCashTenderedTooLow}
                                                </p>
                                            )
                                        }
                                        return (
                                            <p className="text-xs font-medium text-zinc-800 dark:text-zinc-100">
                                                {t.venue.createOrderCashChangePreview.replace(
                                                    "{amount}",
                                                    formatCzkFromCents(cashChangeDueCents(parsed, totalCents))
                                                )}
                                            </p>
                                        )
                                    })()}
                                </div>
                            ) : null}
                        </div>
                    </section>
                </div>

                <div className="border-t border-black/10 bg-white/40 px-5 py-4 dark:border-white/10 dark:bg-white/[0.02]">
                    <div className="mb-3 flex items-end justify-between gap-4 sm:hidden">
                        <span className="text-sm text-zinc-600 dark:text-zinc-400">{t.venue.createOrderTotal}</span>
                        <span className="text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
                            {formatCzkFromCents(totalCents)}
                        </span>
                    </div>
                    <CreateOrderSubmitButton
                        label={t.venue.createOrderSubmit}
                        submittingLabel={t.venue.createOrderSubmitting}
                        blockReason={blockReason}
                        submitting={submitting}
                        onSubmit={() => void submit()}
                    />
                </div>
            </div>
        </div>,
        document.body
    )
}

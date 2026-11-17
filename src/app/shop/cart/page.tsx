"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import { Loader2, ShoppingBag, Sparkles } from "lucide-react"
import clsx from "clsx"
import { DeliveryAddressManagerModal } from "@/components/sushiboss/DeliveryAddressManagerModal"
import { CartSuggestionsRail } from "@/components/sushiboss/CartSuggestionsRail"
import { ShopCartLineItem } from "@/components/sushiboss/ShopCartLineItem"
import {
    buildMergedAddressChoices,
    createDeliveryAddress,
    deleteDeliveryAddress,
    hasGeoCoordinates,
    emptyDeliveryAddress,
    fetchDeliveryAddressBook,
    deliveryAddressFingerprint,
    formatDeliveryOneLine,
    hasSavedStructuredAddress,
    isDeliveryAddressComplete,
    normalizeDeliveryPayload,
    resolveDefaultCartAddress,
    updateDeliveryAddress,
    type DeliveryAddressBookApi,
    type DeliveryAddressPayload,
} from "@/lib/sushiboss/deliveryAddressApi"
import { getLocale, getTranslations, normalizeLocale } from "@/lib/i18n"
import { useCart } from "@/context/CartContext"
import { I18nContext } from "@/lib/i18n/useTranslation"
import { formatCzkFromCents } from "@/lib/sushiboss/shopApi"
import { useCartAddonNames } from "@/lib/sushiboss/useCartAddonNames"
import { resolveCartLineId } from "@/lib/sushiboss/cartLineId"
import {
    isCollectOnDeliveryPayment,
    type ShopPaymentMethodId,
} from "@/lib/sushiboss/shopPaymentMethods"
import { parseCzkInputToCents } from "@/lib/sushiboss/shopCashChange"
import { shopOrderTotalCents } from "@/lib/sushiboss/shopCheckoutTotals"
import { DeliveryFeeSummaryLine } from "@/components/sushiboss/DeliveryFeeSummaryLine"
import { InfoTooltip } from "@/components/sushiboss/InfoTooltip"
import { browserDeviceLocale } from "@/lib/sushiboss/stripeCheckoutLocale"
import { calculateDeliveryQuote, formatDeliveryMoneyFromCents } from "@/lib/sushiboss/deliveryQuote"
import { buildDeliveryFeeTooltip } from "@/lib/sushiboss/deliveryFeeTooltip"
import { countryBiasForCity, mapsLanguageForLocale } from "@/lib/sushiboss/deliveryAddressLocale"
import { getCityCurrency } from "@/lib/sushiboss/deliveryZoneRules"
import { geocodeDeliveryAddress } from "@/lib/sushiboss/geocodeAddress"
import { getShopBranch, getDefaultBranchIdForCity, isShopBranchId } from "@/lib/sushiboss/shopBranches"
import { fetchJSON } from "@/lib/api"
import { userHasVerifiedPhone } from "@/lib/phone/userPhone"
import {
    PhoneVerificationDialog,
    type PhoneVerificationResult,
} from "@/components/PhoneVerificationDialog"
import { CategoryRail, shopCategoryFromPathname, type CategoryId } from "@/components/sushiboss/CategoryRail"
import type { Locale, ShopCityId } from "@/lib/i18n/types"
import { DEFAULT_SHOP_CITY_ID, normalizeStoredShopCityId } from "@/lib/i18n/types"
import { formatUnexpectedErrorMessage } from "@/lib/sushiboss/unexpectedErrorMessage"
import {
    clearPendingCardCheckout,
    isPendingCardCheckoutStale,
    markPendingCardCheckout,
    pendingOrderIsPaid,
    readPendingCardCheckout,
} from "@/lib/sushiboss/pendingCardCheckout"
import {
    newIdempotencyKey,
    placeBookingCheckout,
    resolvePendingBookingId,
    type BookingCheckoutResponse,
} from "@/lib/sushiboss/bookingCheckout"
import {
    validatePromoCode,
    type PromoInvalidReason,
    type ShopPromoDiscountType,
    type ValidatePromoCodeResponse,
} from "@/lib/sushiboss/shopPromoCode"
import { normalizePromoInvalidReason, resolveShopCheckoutErrorMessage, shopFulfillmentScheduleErrorMessage, shopPromoInvalidReasonMessage } from "@/lib/sushiboss/shopPromoCodeMessages"
import { ShopFulfillmentPicker, desiredReadyAtIso } from "@/components/sushiboss/ShopFulfillmentPicker"
import {
    pickupAddressFromBranch,
    type ShopFulfillmentChannel,
    type ShopFulfillmentTiming,
} from "@/lib/sushiboss/shopFulfillmentSchedule"
import { readStoredCartDelivery, writeStoredCartDelivery } from "@/lib/sushiboss/cartDeliveryStorage"
import { restoreStoredCartFulfillment, writeStoredCartFulfillment } from "@/lib/sushiboss/cartFulfillmentStorage"
import { readStoredCartPromo, writeStoredCartPromo } from "@/lib/sushiboss/cartPromoStorage"
import { usePickupPromoCartRepricing } from "@/lib/sushiboss/usePickupPromoCartRepricing"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"
const CITY_STORAGE = "sushiboss_city"
const BRANCH_STORAGE = "sushiboss_branch"

function normalizeCity(raw: string | null): ShopCityId {
    return normalizeStoredShopCityId(raw)
}

type ShopOrderResponse = {
    orderId?: string
    bookingId?: string
    stripeCheckoutUrl?: string | null
    paymentMethod?: string
}

function resolveCheckoutError(
    error: unknown,
    shopMessages: Parameters<typeof resolveShopCheckoutErrorMessage>[1] &
        Parameters<typeof shopFulfillmentScheduleErrorMessage>[1],
    fallback: string,
    unexpectedMessage: string
): string {
    const fulfillmentMapped = shopFulfillmentScheduleErrorMessage(
        error instanceof Error ? error.message : "",
        shopMessages
    )
    if (fulfillmentMapped) return fulfillmentMapped
    return resolveShopCheckoutErrorMessage(error, shopMessages, fallback, unexpectedMessage)
}

export default function ShopCartPage() {
    const { initialLocale } = useContext(I18nContext)
    const [locale, setLocaleState] = useState<Locale>(initialLocale ?? "en")
    const t = getTranslations(locale)
    const router = useRouter()
    const pathname = usePathname() ?? ""
    const { lines, changeQty, remove, clear, addProduct, cartHydrated, repriceLines } = useCart()
    const [cityId, setCityId] = useState<ShopCityId>(DEFAULT_SHOP_CITY_ID)
    const [branchId, setBranchId] = useState<string | null>(null)
    const [payment, setPayment] = useState<ShopPaymentMethodId>("CARD")
    const [fulfillmentChannel, setFulfillmentChannel] = useState<ShopFulfillmentChannel>("DELIVERY")
    const [fulfillmentTiming, setFulfillmentTiming] = useState<ShopFulfillmentTiming>("asap")
    const [fulfillmentYmd, setFulfillmentYmd] = useState<string | null>(null)
    const [fulfillmentHm, setFulfillmentHm] = useState<string | null>(null)
    const [cashTenderedInput, setCashTenderedInput] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [hasToken, setHasToken] = useState(false)
    const [addressBook, setAddressBook] = useState<DeliveryAddressBookApi | null>(null)
    const [selectedDelivery, setSelectedDelivery] = useState<DeliveryAddressPayload>(
        () => readStoredCartDelivery() ?? emptyDeliveryAddress()
    )
    const [addressModalOpen, setAddressModalOpen] = useState(false)
    const [showPhoneDialog, setShowPhoneDialog] = useState(false)
    const [cashOnDeliveryEnabled, setCashOnDeliveryEnabled] = useState(false)
    const [cashOnDeliveryBlockReason, setCashOnDeliveryBlockReason] = useState<string | null>(null)
    const [cashOnDeliveryBanDaysLeft, setCashOnDeliveryBanDaysLeft] = useState<number | null>(null)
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
        return shopPromoInvalidReasonMessage(promoInvalidReason, t.shop)
    }, [promoState, promoInvalidReason, t.shop])
    const promoApplyToken = useRef(0)
    const promoInputRef = useRef<HTMLInputElement>(null)
    const promoRestoredRef = useRef(false)
    const { namesById: addonNamesById, pendingIds: addonPendingIds } = useCartAddonNames(cityId, lines)
    const [fulfillmentHydrated, setFulfillmentHydrated] = useState(false)
    const resumeCheckoutRef = useRef(false)
    const [railCategory, setRailCategory] = useState<CategoryId>("sets")

    const pathCategory = useMemo(() => shopCategoryFromPathname(pathname), [pathname])
    useEffect(() => {
        if (pathCategory) setRailCategory(pathCategory)
    }, [pathCategory])

    const addressChoices = useMemo(() => buildMergedAddressChoices(addressBook), [addressBook])
    const deliveryRows = useMemo(() => {
        if (addressChoices.length > 0) return addressChoices
        if (hasSavedStructuredAddress(selectedDelivery)) {
            return [{ choiceId: "__local__", payload: selectedDelivery }]
        }
        return []
    }, [addressChoices, selectedDelivery])
    useEffect(() => {
        const sync = () => setLocaleState(getLocale())
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    useEffect(() => {
        const sync = () => {
            try {
                setCityId(normalizeCity(localStorage.getItem(CITY_STORAGE)))
                const rawBranch = localStorage.getItem(BRANCH_STORAGE)
                setBranchId(rawBranch && rawBranch.trim() ? rawBranch.trim() : null)
            } catch {
                /* ignore */
            }
            setHasToken(Boolean(typeof window !== "undefined" && localStorage.getItem("auth_token")))
        }
        sync()
        const refreshAddresses = () => {
            sync()
            const tok = Boolean(typeof window !== "undefined" && localStorage.getItem("auth_token"))
            if (!tok) {
                setAddressBook(null)
                return
            }
            void fetchDeliveryAddressBook()
                .then(book => {
                    setAddressBook(book)
                    setSelectedDelivery(prev => {
                        const merged = buildMergedAddressChoices(book)
                        if (hasSavedStructuredAddress(prev)) {
                            const fp = deliveryAddressFingerprint(prev)
                            if (merged.some(c => deliveryAddressFingerprint(c.payload) === fp)) {
                                return prev
                            }
                        }
                        if (isDeliveryAddressComplete(prev)) {
                            const fp = deliveryAddressFingerprint(prev)
                            if (merged.some(c => deliveryAddressFingerprint(c.payload) === fp)) return prev
                        }
                        const resolved = resolveDefaultCartAddress(book)
                        if (hasSavedStructuredAddress(resolved)) return resolved
                        return hasSavedStructuredAddress(prev) ? prev : resolved
                    })
                })
                .catch(() => {
                    setAddressBook(null)
                })
        }
        const refreshCheckoutOptions = () => {
            const tok = Boolean(typeof window !== "undefined" && localStorage.getItem("auth_token"))
            if (!tok) {
                setCashOnDeliveryEnabled(false)
                setCashOnDeliveryBlockReason("NO_PRIOR_DELIVERY")
                setCashOnDeliveryBanDaysLeft(null)
                return
            }
            void fetchJSON<{
                cashOnDeliveryEnabled?: boolean
                cashOnDeliveryBlockReason?: string
                cashOnDeliveryBanDaysLeft?: number
            }>(
                `${API_BASE}/api/v1/shop/orders/checkout-options`,
                undefined,
                true
            )
                .then(opts => {
                    setCashOnDeliveryEnabled(Boolean(opts.cashOnDeliveryEnabled))
                    setCashOnDeliveryBlockReason(opts.cashOnDeliveryBlockReason ?? null)
                    setCashOnDeliveryBanDaysLeft(
                        opts.cashOnDeliveryBanDaysLeft != null ? Number(opts.cashOnDeliveryBanDaysLeft) : null
                    )
                })
                .catch(() => {
                    setCashOnDeliveryEnabled(false)
                    setCashOnDeliveryBlockReason("NO_PRIOR_DELIVERY")
                    setCashOnDeliveryBanDaysLeft(null)
                })
        }
        refreshAddresses()
        refreshCheckoutOptions()
        window.addEventListener("sushiboss:city-changed", sync)
        window.addEventListener("auth:changed", refreshAddresses)
        window.addEventListener("auth:changed", refreshCheckoutOptions)
        return () => {
            window.removeEventListener("sushiboss:city-changed", sync)
            window.removeEventListener("auth:changed", refreshAddresses)
            window.removeEventListener("auth:changed", refreshCheckoutOptions)
        }
    }, [])

    useEffect(() => {
        const restored = restoreStoredCartFulfillment(cityId)
        setFulfillmentChannel(restored.channel)
        setFulfillmentTiming(restored.timing)
        setFulfillmentYmd(restored.ymd)
        setFulfillmentHm(restored.hm)
        setFulfillmentHydrated(true)
    }, [cityId])

    useEffect(() => {
        if (!fulfillmentHydrated) return
        writeStoredCartFulfillment({
            channel: fulfillmentChannel,
            timing: fulfillmentTiming,
            ymd: fulfillmentYmd,
            hm: fulfillmentHm,
        })
    }, [fulfillmentChannel, fulfillmentHm, fulfillmentHydrated, fulfillmentTiming, fulfillmentYmd])

    usePickupPromoCartRepricing({
        cartHydrated: cartHydrated && fulfillmentHydrated,
        lines,
        channel: fulfillmentChannel,
        reprice: repriceLines,
        notify: {
            title: t.shop.pickupPromo.cartPriceChangedTitle,
            body: t.shop.pickupPromo.cartPriceChangedBody,
            hint: t.shop.pickupPromo.cartPriceChangedHint,
        },
    })

    useEffect(() => {
        if (!cashOnDeliveryEnabled && isCollectOnDeliveryPayment(payment)) {
            setPayment("CARD")
        }
    }, [cashOnDeliveryEnabled, payment])

    const cashOnDeliveryBlockMessage =
        !cashOnDeliveryEnabled && cashOnDeliveryBlockReason && cashOnDeliveryBlockReason !== "NONE"
            ? cashOnDeliveryBlockReason === "UNPAID_DELIVERY_BAN"
                ? t.shop.cartPayCashBannedTooltip.replace("{days}", String(cashOnDeliveryBanDaysLeft ?? 0))
                : cashOnDeliveryBlockReason === "OUTSTANDING_LIMIT"
                  ? t.shop.cartPayCashOutstandingTooltip
                  : t.shop.cartPayCashLockedTooltip
            : null

    useEffect(() => {
        if (!selectedDelivery.line1.trim() || !selectedDelivery.city.trim() || hasGeoCoordinates(selectedDelivery)) {
            return
        }
        let cancelled = false
        void geocodeDeliveryAddress(
            selectedDelivery,
            countryBiasForCity(cityId),
            mapsLanguageForLocale(locale)
        )
            .then(coords => {
                if (!coords || cancelled) return
                setSelectedDelivery(prev => {
                    if (hasGeoCoordinates(prev)) return prev
                    if (
                        prev.line1.trim() !== selectedDelivery.line1.trim() ||
                        prev.city.trim() !== selectedDelivery.city.trim() ||
                        prev.postalCode.trim() !== selectedDelivery.postalCode.trim()
                    ) {
                        return prev
                    }
                    return { ...prev, latitude: coords.latitude, longitude: coords.longitude }
                })
            })
            .catch(() => {
                /* keep manual search fallback */
            })
        return () => {
            cancelled = true
        }
    }, [cityId, locale, selectedDelivery])

    // Clear the "select/complete address" error once the address becomes valid,
    // regardless of which path completed it (select, create, update, or async geocoding).
    useEffect(() => {
        if (!error) return
        if (!isDeliveryAddressComplete(selectedDelivery)) return
        if (
            error === t.shop.cartDeliverySearchRequired ||
            error === t.shop.cartDeliveryRequired
        ) {
            setError(null)
        }
    }, [error, selectedDelivery, t.shop.cartDeliverySearchRequired, t.shop.cartDeliveryRequired])

    // Fallback for unreliable Stripe success_url redirects: if the user returns
    // to the cart after a CARD checkout and the redirect back never happened,
    // verify the SPECIFIC pending order (by id) — if it's paid, clear the cart.
    useEffect(() => {
        const marker = readPendingCardCheckout()
        if (!marker) return
        if (isPendingCardCheckoutStale(marker)) {
            clearPendingCardCheckout()
            return
        }
        let cancelled = false
        void (async () => {
            try {
                const token =
                    typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
                if (!token) {
                    clearPendingCardCheckout()
                    return
                }
                const orders = await fetchJSON<
                    { id: string; paymentStatus: string }[]
                >(`${API_BASE}/api/v1/shop/orders/me`, undefined, true)
                if (cancelled) return
                if (pendingOrderIsPaid(marker, orders)) {
                    clear()
                    clearPendingCardCheckout()
                    router.push("/shop/order-complete")
                }
            } catch {
                /* keep cart; marker stays for a later visit */
            }
        })()
        return () => {
            cancelled = true
        }
    }, [clear, router])

    const subtotalCents = useMemo(
        () => lines.reduce((s, l) => s + l.unitPriceCents * l.quantity, 0),
        [lines]
    )

    const branchPhoneDisplay = useMemo(
        () => getShopBranch(getDefaultBranchIdForCity(cityId)).phoneDisplay,
        [cityId]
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
                subtotalCents,
                totalCents: subtotalCents,
                currency: getCityCurrency(cityId),
                zoneId: null,
                zoneLabelKey: null,
                reason: "jk_free" as const,
                freeDeliveryFrom: null,
                minOrder: null,
                baseDeliveryFee: 0,
            }
        }
        return calculateDeliveryQuote(cityId, subtotalCents, normalizeDeliveryPayload(selectedDelivery))
    }, [cityId, selectedDelivery, subtotalCents, fulfillmentChannel])

    const deliveryFeeCentsForTotal = deliveryQuote.status === "ok" ? deliveryQuote.deliveryFeeCents : 0
    const discountCents = appliedPromo?.discountCents ?? 0
    const orderTotalCents = shopOrderTotalCents(subtotalCents, deliveryFeeCentsForTotal, discountCents)

    const cartCurrency = getCityCurrency(cityId)
    const formatCartMoney = (cents: number) =>
        cartCurrency === "CZK" ? formatCzkFromCents(cents) : formatDeliveryMoneyFromCents(cents, cartCurrency)

    const deliveryFeeTooltip = useMemo(
        () => buildDeliveryFeeTooltip(deliveryQuote, t.shop),
        [deliveryQuote, t.shop]
    )

    const placeOrder = useCallback(async () => {
        const quote =
            fulfillmentChannel === "PICKUP"
                ? { status: "ok" as const, deliveryFeeCents: 0 }
                : calculateDeliveryQuote(cityId, subtotalCents, normalizeDeliveryPayload(selectedDelivery))
        const deliveryFeeCents = quote.status === "ok" ? quote.deliveryFeeCents : 0
        const orderTotalCents = shopOrderTotalCents(subtotalCents, deliveryFeeCents, discountCents)
        const desiredReadyAt = desiredReadyAtIso(fulfillmentTiming, cityId, fulfillmentYmd, fulfillmentHm)
        const deliveryAddress =
            fulfillmentChannel === "PICKUP"
                ? pickupAddressFromBranch(pickupBranch)
                : normalizeDeliveryPayload(selectedDelivery)

        let cashTenderedCents: number | undefined
        if (payment === "CASH_ON_DELIVERY") {
            const parsed = parseCzkInputToCents(cashTenderedInput)
            if (parsed == null || parsed < orderTotalCents) return
            cashTenderedCents = parsed
        }

        const body = {
            cityId,
            branchId: branchId ?? undefined,
            paymentMethod: payment,
            deliveryFeeCents,
            deliveryAddress,
            fulfillmentChannel,
            ...(desiredReadyAt ? { desiredReadyAt } : {}),
            lines: lines.map(l => ({ productId: l.productId, quantity: l.quantity })),
            checkoutLocale: locale,
            deviceLocale: browserDeviceLocale(),
            ...(cashTenderedCents != null ? { cashTenderedCents } : {}),
            ...(appliedPromo ? { promoCode: appliedPromo.code } : {}),
        }
        const linesWithOptions = lines.map(l => ({
            productId: l.productId,
            quantity: l.quantity,
            selectedOptions: (l.selectedOptions ?? []).map(o => ({
                groupId: o.groupId,
                optionProductId: o.optionProductId,
                quantity: o.quantity ?? 1,
            })),
        }))
        const reqBody = {
            ...body,
            lines: linesWithOptions,
            returnOrigin: typeof window !== "undefined" ? window.location.origin : undefined,
        }
        const isCard = payment === "CARD"
        let order: ShopOrderResponse
        if (isCard) {
            const booking = await placeBookingCheckout(API_BASE, reqBody, newIdempotencyKey())
            order = {
                orderId: booking.orderId,
                bookingId: booking.bookingId,
                stripeCheckoutUrl: booking.stripeCheckoutUrl,
                paymentMethod: booking.paymentMethod,
            }
        } else {
            order = await fetchJSON<ShopOrderResponse>(`${API_BASE}/api/v1/shop/orders`, {
                method: "POST",
                body: JSON.stringify(reqBody),
            }, true)
        }

        if (isCard && order.stripeCheckoutUrl) {
            const bookingId = resolvePendingBookingId(order as BookingCheckoutResponse)
            if (bookingId) markPendingCardCheckout(bookingId)
            window.location.href = order.stripeCheckoutUrl
            return
        }

        clear()
        writeStoredCartPromo(null)
        writeStoredCartDelivery(null)
        writeStoredCartFulfillment(null)
        router.push(
            isCollectOnDeliveryPayment(payment)
                ? fulfillmentChannel === "PICKUP"
                    ? "/shop/order-complete?pay=pickup"
                    : "/shop/order-complete?pay=delivery"
                : "/shop/order-complete"
        )
    }, [
        appliedPromo,
        branchId,
        cashTenderedInput,
        cityId,
        clear,
        discountCents,
        fulfillmentChannel,
        fulfillmentHm,
        fulfillmentTiming,
        fulfillmentYmd,
        lines,
        locale,
        payment,
        pickupBranch,
        router,
        selectedDelivery,
        subtotalCents,
    ])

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
                        ? t.shop.cartPromoFreeDelivery
                        : res.description ?? "",
            })
            setPromoState("valid")
            setPromoInvalidReason(null)
            writeStoredCartPromo({ code: code.toUpperCase(), cityId, branchId: branchId ?? null })
        } else {
            setAppliedPromo(null)
            setPromoState("invalid")
            setPromoInvalidReason(normalizePromoInvalidReason(res.reason))
            writeStoredCartPromo(null)
        }
    }, [promoInput, runPromoValidation, t.shop.cartPromoFreeDelivery, cityId, branchId])

    const removePromo = useCallback(() => {
        ++promoApplyToken.current
        setAppliedPromo(null)
        setPromoState("idle")
        setPromoInvalidReason(null)
        setPromoInput("")
        writeStoredCartPromo(null)
    }, [])

    useEffect(() => {
        if (!cartHydrated || !hasToken || promoRestoredRef.current || appliedPromo) return
        const stored = readStoredCartPromo()
        if (!stored) return
        if (stored.cityId !== cityId || stored.branchId !== (branchId ?? null)) {
            writeStoredCartPromo(null)
            return
        }
        promoRestoredRef.current = true
        setPromoInput(stored.code)
        void (async () => {
            const res = await runPromoValidation(stored.code)
            if (!res) return
            if (res.valid && res.discountCents > 0) {
                setAppliedPromo({
                    code: stored.code.toUpperCase(),
                    discountType: res.discountType ?? "FIXED_CENTS",
                    discountCents: res.discountCents,
                    description:
                        res.discountType === "FREE_DELIVERY"
                            ? t.shop.cartPromoFreeDelivery
                            : res.description ?? "",
                })
                setPromoState("valid")
                setPromoInvalidReason(null)
            } else {
                writeStoredCartPromo(null)
            }
        })()
    }, [
        appliedPromo,
        branchId,
        cartHydrated,
        cityId,
        hasToken,
        runPromoValidation,
        t.shop.cartPromoFreeDelivery,
    ])

    useEffect(() => {
        promoRestoredRef.current = false
    }, [cityId, branchId])

    // Re-validate an already-applied promo when the cart subtotal or delivery fee changes,
    // so the discount stays accurate (e.g. percent or min-subtotal rules).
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
                                      ? t.shop.cartPromoFreeDelivery
                                      : res.description ?? prev.description,
                          }
                        : prev
                )
                setPromoState("valid")
                setPromoInvalidReason(null)
                if (appliedPromo) {
                    writeStoredCartPromo({
                        code: appliedPromo.code,
                        cityId,
                        branchId: branchId ?? null,
                    })
                }
            } else {
                setAppliedPromo(null)
                setPromoState("invalid")
                setPromoInvalidReason(normalizePromoInvalidReason(res.reason))
                writeStoredCartPromo(null)
            }
        }, 500)
        return () => clearTimeout(token)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [subtotalCents, deliveryFeeCentsForTotal])

    const saveCheckoutPhone = useCallback(
        async ({ phone, verificationToken }: PhoneVerificationResult) => {
            const token = localStorage.getItem("auth_token")
            const normalized = normalizeLocale(getLocale()) || "uk"
            const unexpectedMessage = formatUnexpectedErrorMessage(t.shop, branchPhoneDisplay)
            const res = await fetch(`${API_BASE}/api/v1/users/me`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify({
                    phone,
                    phoneVerificationToken: verificationToken,
                    locale: normalized === "uk" ? "uk-UA" : normalized,
                }),
            })
            if (!res.ok) {
                const data = await res.json().catch(() => null)
                throw new Error(data?.message || unexpectedMessage)
            }
            setShowPhoneDialog(false)
            window.dispatchEvent(new CustomEvent("auth:changed"))
            if (resumeCheckoutRef.current) {
                resumeCheckoutRef.current = false
                setSubmitting(true)
                try {
                    await placeOrder()
                } catch (e: unknown) {
                    setError(resolveCheckoutError(e, t.shop, t.shop.cartOrderError, unexpectedMessage))
                } finally {
                    setSubmitting(false)
                }
            }
        },
        [branchPhoneDisplay, placeOrder, t.shop]
    )

    const checkout = useCallback(async () => {
        setError(null)
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
        const unexpectedMessage = formatUnexpectedErrorMessage(t.shop, branchPhoneDisplay)
        if (!token) {
            window.scrollTo(0, 0)
            router.push(`/auth/login?next=${encodeURIComponent("/shop/cart")}`)
            return
        }
        if (lines.length === 0) return
        if (fulfillmentTiming === "scheduled" && (!fulfillmentYmd || !fulfillmentHm)) {
            setError(t.shop.cartFulfillmentSlotRequired)
            return
        }
        if (fulfillmentChannel === "DELIVERY") {
            if (!isDeliveryAddressComplete(selectedDelivery)) {
                setError(
                    selectedDelivery.latitude == null
                        ? t.shop.cartDeliverySearchRequired
                        : t.shop.cartDeliveryRequired
                )
                return
            }
            const quote = calculateDeliveryQuote(cityId, subtotalCents, normalizeDeliveryPayload(selectedDelivery))
            if (quote.status === "outside_zones") {
                setError(t.shop.cartDeliveryOutsideZone)
                return
            }
        }
        try {
            const me = await fetchJSON<{ phone?: string | null }>(`${API_BASE}/api/v1/users/me`, undefined, true)
            if (!userHasVerifiedPhone(me.phone)) {
                resumeCheckoutRef.current = true
                setShowPhoneDialog(true)
                return
            }
        } catch (e: unknown) {
            setError(resolveCheckoutError(e, t.shop, t.shop.cartOrderError, unexpectedMessage))
            return
        }

        setSubmitting(true)
        try {
            await placeOrder()
        } catch (e: unknown) {
            setError(resolveCheckoutError(e, t.shop, t.shop.cartOrderError, unexpectedMessage))
        } finally {
            setSubmitting(false)
        }
    }, [branchPhoneDisplay, cityId, fulfillmentChannel, fulfillmentHm, fulfillmentTiming, fulfillmentYmd, lines, placeOrder, router, selectedDelivery, subtotalCents, t.shop])

    const applySelectedDelivery = useCallback((next: DeliveryAddressPayload) => {
        const normalized = normalizeDeliveryPayload(next)
        setSelectedDelivery(normalized)
        if (hasSavedStructuredAddress(normalized)) {
            writeStoredCartDelivery(normalized)
        }
        if (isDeliveryAddressComplete(normalized)) {
            setError(null)
        }
    }, [])

    const cashTenderedFieldError = useMemo(() => {
        if (payment !== "CASH_ON_DELIVERY" || !cashOnDeliveryEnabled) return null
        const parsed = parseCzkInputToCents(cashTenderedInput)
        if (parsed == null) return null
        if (parsed < orderTotalCents) return t.shop.cartPayCashTenderedTooLow
        return null
    }, [
        payment,
        cashOnDeliveryEnabled,
        cashTenderedInput,
        t.shop.cartPayCashTenderedTooLow,
        orderTotalCents,
    ])

    const cashTenderedBlockReason = useMemo(() => {
        if (payment !== "CASH_ON_DELIVERY" || !cashOnDeliveryEnabled) return null
        if (cashTenderedFieldError) return cashTenderedFieldError
        if (parseCzkInputToCents(cashTenderedInput) == null) return t.shop.cartPayCashTenderedRequired
        return null
    }, [
        payment,
        cashOnDeliveryEnabled,
        cashTenderedFieldError,
        cashTenderedInput,
        t.shop.cartPayCashTenderedRequired,
    ])

    const payCashLabel = fulfillmentChannel === "PICKUP" ? t.shop.cartPayCashPickup : t.shop.cartPayCash
    const payTerminalLabel = fulfillmentChannel === "PICKUP" ? t.shop.cartPayTerminalPickup : t.shop.cartPayTerminal

    const canSubmit =
        !submitting &&
        !cashTenderedBlockReason &&
        (fulfillmentTiming !== "scheduled" || Boolean(fulfillmentYmd && fulfillmentHm))

    return (
        <div className="relative flex min-h-0 w-full flex-1 flex-col">
            <CategoryRail
                mode="desktop"
                categories={t.shop.categories}
                active={railCategory}
                onChange={setRailCategory}
                linkHrefFor={id => `/shop/${id}`}
            />
            <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col">
                <div className="flex min-h-0 flex-1 flex-col md:flex-row md:items-stretch">
                    <div
                        className="hidden shrink-0 border-black/10 dark:border-sushiboss-ash/10 md:block md:w-[4.5rem]"
                        aria-hidden
                    />
                    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                        <div className="mx-auto min-h-[72vh] w-full min-w-0 max-w-2xl py-8 pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[max(7rem,env(safe-area-inset-bottom,0px)+5.5rem)] pt-6">
            <h1 className="text-center text-2xl font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-3xl">
                {t.shop.cartTitle}
            </h1>

            {cartHydrated && lines.length > 0 ? (
                <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <p className="min-w-0 max-w-xl text-center text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash sm:text-left">
                        {t.shop.cartReviewPrompt}
                    </p>
                    <Link
                        href="/shop/sets"
                        className="flex min-h-11 w-full max-w-full min-w-0 shrink-0 items-center justify-center rounded-xl border border-sushiboss-chestnut/45 bg-gradient-to-r from-sushiboss-brown/90 to-sushiboss-chestnut/90 px-4 py-2.5 text-center text-sm font-semibold leading-snug text-white shadow-md transition hover:brightness-110 dark:text-sushiboss-dust sm:min-h-10 sm:w-auto sm:px-5 sm:py-2"
                    >
                        {t.shop.cartContinueShopping}
                    </Link>
                </div>
            ) : null}

            {!cartHydrated ? (
                <p className="mt-6 text-sm text-zinc-500 dark:text-sushiboss-ash">{t.common.loading}</p>
            ) : lines.length === 0 ? (
                <div className="mt-8 flex flex-col items-center">
                    <div className="relative w-full max-w-md overflow-hidden rounded-3xl border border-black/10 bg-gradient-to-b from-zinc-100/95 via-zinc-100/80 to-zinc-200/60 p-8 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)] dark:border-white/10 dark:from-[#1a1416] dark:via-[#14100f] dark:to-[#0c0a0a] dark:shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)]">
                        <div
                            className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-sushiboss-chestnut/25 blur-3xl dark:bg-sushiboss-brown/30"
                            aria-hidden
                        />
                        <div
                            className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-sushiboss-brown/15 blur-3xl dark:bg-sushiboss-chestnut/25"
                            aria-hidden
                        />
                        <div className="relative mx-auto mb-5 flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-2xl border border-sushiboss-brown/35 bg-gradient-to-br from-sushiboss-brown/25 to-sushiboss-chestnut/20 shadow-lg shadow-black/20 dark:border-sushiboss-chestnut/40 dark:from-sushiboss-brown/35 dark:to-sushiboss-chestnut/25">
                            <ShoppingBag
                                className="h-9 w-9 text-sushiboss-brown dark:text-sushiboss-dust"
                                strokeWidth={1.5}
                                aria-hidden
                            />
                        </div>
                        <div className="relative inline-flex items-center gap-1.5 rounded-full border border-sushiboss-chestnut/45 bg-sushiboss-brown/14 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sushiboss-chestnut dark:border-red-300/40 dark:bg-sushiboss-chestnut/28 dark:text-red-100">
                            <Sparkles className="h-3.5 w-3.5 text-sushiboss-chestnut dark:text-red-100" aria-hidden />
                            Sushiboss
                        </div>
                        <h2 className="relative mt-4 text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust sm:text-xl">
                            {t.shop.cartEmpty}
                        </h2>
                        <p className="relative mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash">
                            {t.shop.cartEmptySubtitle}
                        </p>
                        <Link
                            href="/shop/sets"
                            className="relative mt-8 inline-flex min-h-12 w-full max-w-xs items-center justify-center gap-2 rounded-2xl border border-sushiboss-chestnut/50 bg-gradient-to-r from-sushiboss-brown via-sushiboss-chestnut to-sushiboss-brown px-8 text-sm font-semibold text-white shadow-[0_12px_40px_-12px_rgba(120,40,40,0.65)] transition hover:brightness-110 active:scale-[0.98] dark:border-sushiboss-chestnut/40 dark:from-sushiboss-brown dark:via-sushiboss-chestnut dark:to-sushiboss-brown dark:text-sushiboss-dust dark:shadow-[0_16px_48px_-16px_rgba(0,0,0,0.9)] sm:w-auto"
                        >
                            {t.shop.cartBrowseMenu}
                        </Link>
                    </div>
                </div>
            ) : (
                <>
                    <ul className="mt-6 space-y-4">
                        {lines.map(line => {
                            const lineId = resolveCartLineId(line)
                            return (
                                <ShopCartLineItem
                                    key={lineId}
                                    line={line}
                                    locale={locale}
                                    addLabel={t.shop.addToCart}
                                    removeLabel={t.shop.cartRemoveLine}
                                    fetchedNamesById={addonNamesById}
                                    pendingIds={addonPendingIds}
                                    onAdd={() => changeQty(lineId, 1)}
                                    onIncrement={() => changeQty(lineId, 1)}
                                    onDecrement={() => changeQty(lineId, -1)}
                                    onRemove={() => remove(lineId)}
                                    pickupDealLabel={
                                        line.pickupPromo ? t.shop.pickupPromo.cartLinePickupDeal : null
                                    }
                                />
                            )
                        })}
                    </ul>
                    <CartSuggestionsRail
                        cityId={cityId}
                        lines={lines}
                        locale={locale}
                        addLabel={t.shop.addToCart}
                        onAdd={addProduct}
                        title={t.shop.cartSuggestionsTitle}
                    />
                </>
            )}

            {cartHydrated && lines.length > 0 && (
                <div className="mt-8 space-y-4 rounded-2xl border border-black/10 bg-zinc-100/90 p-4 dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:p-5">
                    {hasToken ? (
                        <div className="space-y-4 border-b border-black/10 pb-4 dark:border-sushiboss-ash/15">
                            <ShopFulfillmentPicker
                                cityId={cityId}
                                locale={locale}
                                channel={fulfillmentChannel}
                                timing={fulfillmentTiming}
                                selectedYmd={fulfillmentYmd}
                                selectedHm={fulfillmentHm}
                                pickupAddressLine={
                                    fulfillmentChannel === "PICKUP"
                                        ? pickupBranch.addressLine
                                        : null
                                }
                                labels={{
                                    title: t.shop.cartFulfillmentTitle,
                                    delivery: t.shop.cartFulfillmentDelivery,
                                    deliveryHint: t.shop.cartFulfillmentDeliveryHint,
                                    pickup: t.shop.cartFulfillmentPickup,
                                    pickupHint: t.shop.cartFulfillmentPickupHint,
                                    when: t.shop.cartFulfillmentWhen,
                                    asap: t.shop.cartFulfillmentAsap,
                                    asapHint: t.shop.cartFulfillmentAsapHint,
                                    scheduled: t.shop.cartFulfillmentScheduled,
                                    scheduledHint: t.shop.cartFulfillmentScheduledHint,
                                    date: t.shop.cartFulfillmentDate,
                                    time: t.shop.cartFulfillmentTime,
                                    today: t.shop.cartFulfillmentToday,
                                    tomorrow: t.shop.cartFulfillmentTomorrow,
                                    pickupAt: t.shop.cartFulfillmentPickupAt,
                                    noSlots: t.shop.cartFulfillmentNoSlots,
                                }}
                                onChannelChange={setFulfillmentChannel}
                                onTimingChange={setFulfillmentTiming}
                                onSlotChange={(ymd, hm) => {
                                    setFulfillmentYmd(ymd)
                                    setFulfillmentHm(hm || null)
                                }}
                            />
                            {fulfillmentChannel === "DELIVERY" ? (
                                <>
                                    <div>
                                        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-sushiboss-ash/80">
                                            {t.shop.cartDeliveryTitle}
                                        </p>
                                        <p className="mt-1 text-xs text-zinc-600 dark:text-sushiboss-ash">
                                            {t.shop.cartDeliverySubtitle}
                                        </p>
                                        <p className="mt-2 text-sm font-medium text-zinc-900 dark:text-sushiboss-dust">
                                            {formatDeliveryOneLine(selectedDelivery)}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setAddressModalOpen(true)}
                                        className="flex min-h-11 w-full min-w-0 items-center justify-center rounded-xl border border-dashed border-sushiboss-brown/45 bg-transparent px-3 text-sm font-medium text-sushiboss-brown transition hover:bg-sushiboss-brown/10 dark:border-red-300/35 dark:text-red-200/95 dark:hover:bg-sushiboss-brown/20 sm:min-h-10"
                                    >
                                        {t.shop.cartManageAddress}
                                    </button>
                                </>
                            ) : null}
                        </div>
                    ) : null}
                    <div className="space-y-2 border-b border-black/10 pb-4 dark:border-sushiboss-ash/15">
                        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-sushiboss-ash/80">
                            {t.shop.cartPaymentType}
                        </p>
                        <label className="flex min-h-[3.25rem] cursor-pointer items-start gap-3 rounded-xl border border-black/10 p-3.5 active:bg-black/[0.03] dark:border-sushiboss-ash/20 dark:active:bg-white/[0.04] sm:items-center sm:p-3">
                            <input
                                type="radio"
                                name="pay"
                                checked={payment === "CARD"}
                                onChange={() => setPayment("CARD")}
                                className="mt-1 h-4 w-4 shrink-0 accent-sushiboss-brown sm:mt-0"
                            />
                            <span className="min-w-0">
                                <span className="font-medium text-zinc-900 dark:text-sushiboss-dust">
                                    {t.shop.cartPayCard}
                                </span>
                            </span>
                        </label>
                        {!cashOnDeliveryEnabled ? (
                            <>
                                <InfoTooltip text={cashOnDeliveryBlockMessage ?? t.shop.cartPayCashLockedTooltip} className="w-full">
                                    <label className="flex min-h-[3.25rem] w-full cursor-not-allowed items-center gap-3 rounded-xl border border-black/10 p-3.5 opacity-75 sm:p-3 dark:border-sushiboss-ash/20">
                                        <input
                                            type="radio"
                                            name="pay"
                                            checked={payment === "TERMINAL_ON_DELIVERY"}
                                            disabled
                                            className="h-4 w-4 shrink-0 cursor-not-allowed accent-sushiboss-brown"
                                        />
                                        <span className="min-w-0 font-medium text-zinc-900 dark:text-sushiboss-dust">
                                            {payTerminalLabel}
                                        </span>
                                    </label>
                                </InfoTooltip>
                                <InfoTooltip text={cashOnDeliveryBlockMessage ?? t.shop.cartPayCashLockedTooltip} className="w-full">
                                    <label className="flex min-h-[3.25rem] w-full cursor-not-allowed items-center gap-3 rounded-xl border border-black/10 p-3.5 opacity-75 sm:p-3 dark:border-sushiboss-ash/20">
                                        <input
                                            type="radio"
                                            name="pay"
                                            checked={payment === "CASH_ON_DELIVERY"}
                                            disabled
                                            className="h-4 w-4 shrink-0 cursor-not-allowed accent-sushiboss-brown"
                                        />
                                        <span className="min-w-0 font-medium text-zinc-900 dark:text-sushiboss-dust">
                                            {payCashLabel}
                                        </span>
                                    </label>
                                </InfoTooltip>
                            </>
                        ) : (
                            <>
                                <label className="flex min-h-[3.25rem] cursor-pointer items-center gap-3 rounded-xl border border-black/10 p-3.5 active:bg-black/[0.03] sm:p-3 dark:border-sushiboss-ash/20 dark:active:bg-white/[0.04]">
                                    <input
                                        type="radio"
                                        name="pay"
                                        checked={payment === "TERMINAL_ON_DELIVERY"}
                                        onChange={() => setPayment("TERMINAL_ON_DELIVERY")}
                                        className="h-4 w-4 shrink-0 accent-sushiboss-brown"
                                    />
                                    <span className="min-w-0 font-medium text-zinc-900 dark:text-sushiboss-dust">
                                        {payTerminalLabel}
                                    </span>
                                </label>
                                <label className="flex min-h-[3.25rem] cursor-pointer items-center gap-3 rounded-xl border border-black/10 p-3.5 active:bg-black/[0.03] sm:p-3 dark:border-sushiboss-ash/20 dark:active:bg-white/[0.04]">
                                    <input
                                        type="radio"
                                        name="pay"
                                        checked={payment === "CASH_ON_DELIVERY"}
                                        onChange={() => setPayment("CASH_ON_DELIVERY")}
                                        className="h-4 w-4 shrink-0 accent-sushiboss-brown"
                                    />
                                    <span className="min-w-0 font-medium text-zinc-900 dark:text-sushiboss-dust">
                                        {payCashLabel}
                                    </span>
                                </label>
                            </>
                        )}
                    </div>
                    <div className="flex justify-between text-sm text-zinc-700 dark:text-sushiboss-ash">
                        <span>{t.shop.cartSubtotal}</span>
                        <span className="tabular-nums font-medium text-zinc-900 dark:text-sushiboss-dust">
                            {formatCartMoney(subtotalCents)}
                        </span>
                    </div>
                    {hasToken && (fulfillmentChannel === "PICKUP" || isDeliveryAddressComplete(selectedDelivery)) ? (
                        <DeliveryFeeSummaryLine
                            quote={deliveryQuote}
                            label={t.shop.cartDeliveryFee}
                            tooltip={fulfillmentChannel === "PICKUP" ? t.shop.cartFulfillmentPickup : deliveryFeeTooltip}
                        />
                    ) : hasToken ? (
                        <p className="text-xs text-zinc-500 dark:text-sushiboss-ash/90">
                            {t.shop.cartDeliverySelectAddressForFee}
                        </p>
                    ) : null}
                    {deliveryQuote.status === "outside_zones" && hasToken && fulfillmentChannel === "DELIVERY" ? (
                        <p className="text-xs text-amber-700 dark:text-amber-300/95">{t.shop.cartDeliveryOutsideZone}</p>
                    ) : null}
                    {appliedPromo ? (
                        <div className="flex items-center justify-between text-sm text-zinc-700 dark:text-sushiboss-ash">
                            <span className="flex items-center gap-2">
                                {t.shop.cartPromoLabel} ({appliedPromo.code})
                                <button
                                    type="button"
                                    onClick={removePromo}
                                    className="rounded-full border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 hover:text-rose-700 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-300 dark:hover:bg-rose-500/25 dark:hover:text-rose-200"
                                >
                                    {t.shop.cartPromoRemove}
                                </button>
                            </span>
                            <span className="tabular-nums font-medium text-zinc-900 dark:text-sushiboss-dust">
                                −{formatCartMoney(appliedPromo.discountCents)}
                            </span>
                        </div>
                    ) : null}
                    <div className="flex justify-between text-base font-semibold text-zinc-900 dark:text-sushiboss-dust">
                        <span>{t.shop.cartTotal}</span>
                        <span className="tabular-nums">{formatCartMoney(orderTotalCents)}</span>
                    </div>

                    {hasToken && !appliedPromo ? (
                        <div className="space-y-2 border-t border-black/10 pt-4 dark:border-sushiboss-ash/15">
                            <label className="block">
                                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-sushiboss-ash/80">
                                    {t.shop.cartPromoLabel}
                                </span>
                                <div className="mt-1 flex gap-2">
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
                                        placeholder={t.shop.cartPromoPlaceholder}
                                        className="h-11 min-w-0 flex-1 rounded-xl border border-black/10 bg-transparent px-3 text-base text-zinc-900 placeholder:text-zinc-400 focus:border-sushiboss-brown focus:outline-none dark:border-sushiboss-ash/20 dark:text-sushiboss-dust dark:placeholder:text-sushiboss-ash/60"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => void applyPromo()}
                                        disabled={!promoInput.trim() || promoState === "validating"}
                                        className="h-10 shrink-0 rounded-xl border border-sushiboss-brown/50 bg-sushiboss-brown/10 px-4 text-sm font-semibold text-sushiboss-brown transition hover:bg-sushiboss-brown/20 disabled:opacity-50 dark:border-red-300/40 dark:text-red-200/95 dark:hover:bg-sushiboss-brown/20"
                                    >
                                        {promoState === "validating" ? t.shop.cartPromoApplying : t.shop.cartPromoApply}
                                    </button>
                                </div>
                            </label>
                            {promoState === "invalid" && promoError ? (
                                <p className="text-xs text-rose-600 dark:text-rose-400">{promoError}</p>
                            ) : null}
                        </div>
                    ) : null}

                    {payment === "CASH_ON_DELIVERY" && cashOnDeliveryEnabled ? (
                        <div className="space-y-2 rounded-xl border border-black/10 bg-white/50 p-3.5 dark:border-sushiboss-ash/20 dark:bg-white/[0.03]">
                            <label className="block">
                                <span className="mb-1 block text-sm font-medium text-zinc-900 dark:text-sushiboss-dust">
                                    {t.shop.cartPayCashTenderedLabel.replace("{currency}", cartCurrency)}
                                </span>
                                <input
                                    type="text"
                                    inputMode="decimal"
                                    value={cashTenderedInput}
                                    onChange={e => {
                                        setError(null)
                                        setCashTenderedInput(e.target.value)
                                    }}
                                    className={clsx(
                                        "min-h-11 w-full rounded-xl border bg-white px-3 text-base text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-sushiboss-brown dark:bg-[#0f1612] dark:text-sushiboss-dust dark:placeholder:text-sushiboss-ash/60",
                                        cashTenderedFieldError
                                            ? "border-rose-500 dark:border-rose-500"
                                            : "border-black/10 dark:border-sushiboss-ash/25"
                                    )}
                                    placeholder={t.shop.cartPayCashTenderedPlaceholder}
                                />
                            </label>
                            {cashTenderedFieldError && (
                                <p className="text-sm text-rose-600">{cashTenderedFieldError}</p>
                            )}
                        </div>
                    ) : null}

                    {!hasToken && (
                        <p className="text-center text-sm text-sushiboss-chestnut dark:text-red-200/95">{t.shop.cartLoginToPay}</p>
                    )}

                    {error && <p className="text-sm text-rose-600">{error}</p>}

                    <div
                        className="flex w-full"
                        title={cashTenderedBlockReason ?? undefined}
                    >
                        <button
                            type="button"
                            disabled={!canSubmit}
                            onClick={() => void checkout()}
                            className="btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl px-4 text-base disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                    {t.shop.cartPlacingOrder}
                                </>
                            ) : (
                                t.shop.cartCheckout
                            )}
                        </button>
                    </div>
                </div>
            )}

            <DeliveryAddressManagerModal
                open={addressModalOpen}
                onClose={() => setAddressModalOpen(false)}
                addresses={deliveryRows}
                selected={selectedDelivery}
                title={t.shop.cartSavedAddresses}
                manageLabel={t.shop.cartManageAddress}
                editLabel={t.shop.cartEditAddress}
                deleteLabel={t.common.delete}
                deleteConfirmLabel={t.shop.cartDeleteAddressConfirm}
                newAddressLabel={t.shop.cartNewAddress}
                primaryCheckboxLabel={t.shop.cartPrimaryAddressCheckbox}
                primaryBadgeLabel={t.shop.cartPrimaryAddressBadge}
                requiredErrorLabel={t.shop.cartDeliveryRequired}
                searchRequiredErrorLabel={t.shop.cartDeliverySearchRequired}
                saveLabel={t.common.save}
                cancelLabel={t.common.cancel}
                countryBias={countryBiasForCity(cityId)}
                mapsLanguage={mapsLanguageForLocale(locale)}
                shopCityId={cityId}
                labels={{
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
                }}
                onSelect={v => applySelectedDelivery(v)}
                onCreate={async (v, primary) => {
                    const next = normalizeDeliveryPayload(v)
                    const updated = await createDeliveryAddress(next, primary)
                    setAddressBook(updated)
                    const merged = buildMergedAddressChoices(updated)
                    const fp = deliveryAddressFingerprint(next)
                    const picked = merged.find(x => deliveryAddressFingerprint(x.payload) === fp)
                    applySelectedDelivery(picked ? picked.payload : next)
                }}
                onUpdate={async (addressId, v, primary) => {
                    const next = normalizeDeliveryPayload(v)
                    const updated = await updateDeliveryAddress(addressId, next, primary)
                    setAddressBook(updated)
                    const merged = buildMergedAddressChoices(updated)
                    const fp = deliveryAddressFingerprint(next)
                    const picked = merged.find(x => deliveryAddressFingerprint(x.payload) === fp)
                    applySelectedDelivery(picked ? picked.payload : next)
                }}
                onDelete={async addressId => {
                    const row = deliveryRows.find(r => r.choiceId === addressId)
                    const deletedFp = row ? deliveryAddressFingerprint(row.payload) : null
                    const updated = await deleteDeliveryAddress(addressId)
                    setAddressBook(updated)
                    if (deletedFp && deliveryAddressFingerprint(selectedDelivery) === deletedFp) {
                        applySelectedDelivery(resolveDefaultCartAddress(updated))
                    }
                }}
            />

            <PhoneVerificationDialog
                open={showPhoneDialog}
                purpose="OAUTH_ONBOARDING"
                authToken={typeof window !== "undefined" ? localStorage.getItem("auth_token") : null}
                title={t.auth.phoneVerificationTitle}
                description={t.auth.phoneVerificationAccountDescription}
                onVerified={saveCheckoutPhone}
                onClose={() => {
                    resumeCheckoutRef.current = false
                    setShowPhoneDialog(false)
                }}
                allowClose
            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

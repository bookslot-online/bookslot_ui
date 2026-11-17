"use client"

import Image from "next/image"
import Link from "next/link"
import { useMemo, useEffect, useState, useContext, useRef } from "react"
import { useParams, useSearchParams } from "next/navigation"
import { ChevronLeft } from "lucide-react"
import { getLocale } from "@/lib/i18n"
import { I18nContext, useTranslation } from "@/lib/i18n/useTranslation"
import type { Locale, ShopCityId } from "@/lib/i18n/types"
import { DEFAULT_SHOP_CITY_ID, normalizeStoredShopCityId } from "@/lib/i18n/types"
import { useCart } from "@/context/CartContext"
import { CategoryRail } from "@/components/sushiboss/CategoryRail"
import { ShopLineQtyControl } from "@/components/sushiboss/ShopLineQtyControl"
import { fetchJSON, getCurrentUserLogin } from "@/lib/api"
import {
    fetchProductOptions,
    fetchProductReviews,
    fetchShopProduct,
    formatCzkFromCents,
    productDisplayName,
    type ShopProductApi,
    type ShopProductReviewApi,
} from "@/lib/sushiboss/shopApi"
import {
    averageProductReviewRating,
    dedupeProductReviews,
    DEFAULT_PRODUCT_REVIEW_FILTERS,
    formatReviewRatingAria,
    productReviewLabels,
    profileReviewAuthorName,
    type ProductReviewFilters,
} from "@/lib/sushiboss/productReviews"
import { ProductReviewsDialog } from "@/components/sushiboss/ProductReviewsDialog"
import { ProductExtraOptionCard } from "@/components/sushiboss/ProductExtraOptionCard"
import { ProductDescriptionCopy } from "@/components/sushiboss/ProductDescriptionCopy"
import { SetProductContent } from "@/components/sushiboss/SetProductContent"
import { resolveProductContent } from "@/lib/sushiboss/productSetContent"
import { pickLocalized } from "@/lib/sushiboss/catalogLocale"
import { ProductImageBadges } from "@/components/sushiboss/ProductImageBadges"
import { StarRatingPicker } from "@/components/sushiboss/StarRatingPicker"
import { formatShopWeightGrams, resolveProductWeightGrams } from "@/lib/sushiboss/shopWeight"
import {
    cartLineFromShopProduct,
    resolvePickupPromoUnitCents,
} from "@/lib/sushiboss/cartPickupPromo"
import { isPickupPromoProductId } from "@/lib/sushiboss/shopPickupPromo"
import type { ShopFulfillmentChannel } from "@/lib/sushiboss/shopFulfillmentSchedule"
import { restoreStoredCartFulfillment } from "@/lib/sushiboss/cartFulfillmentStorage"
import {
    buildShopExtraOptionGroups,
    maxOptionQuantityForGroup,
    optionGroupIdForProduct,
    optionGroupLabel,
} from "@/lib/sushiboss/shopProductOptions"
import { buildCartLineId, selectedOptionsToQuantityMap } from "@/lib/sushiboss/cartLineId"

const CITY_STORAGE = "sushiboss_city"

function normalizeWeightLine(line: string): number | null {
    const m = line
        .trim()
        .toLowerCase()
        .match(/^(\d+(?:[.,]\d+)?)\s*(g|kg|г|кг)\.?$/)
    if (!m) return null
    const value = Number(m[1].replace(",", "."))
    if (!Number.isFinite(value)) return null
    const unit = m[2]
    return unit === "kg" || unit === "кг" ? value * 1000 : value
}

function removeDuplicatedWeightLine(description: string, weightGrams?: number | null): string {
    if (weightGrams == null) return description
    return description
        .split(/\r?\n/)
        .filter(line => {
            const parsed = normalizeWeightLine(line)
            return parsed == null || Math.abs(parsed - weightGrams) >= 0.5
        })
        .join("\n")
}

export default function ProductPage() {
    const { initialLocale } = useContext(I18nContext)
    const t = useTranslation()
    const params = useParams<{ id: string }>()
    const searchParams = useSearchParams()
    const cartLineParam = searchParams.get("cartLine")
    const productId = String(params?.id ?? "")
    const { addProduct, changeQty, remove, lines, cartHydrated } = useCart()
    const restoredCartLineRef = useRef<string | null>(null)

    const [locale, setLocale] = useState<Locale>(initialLocale ?? "en")
    const [cityId, setCityId] = useState<ShopCityId>(DEFAULT_SHOP_CITY_ID)
    const [product, setProduct] = useState<ShopProductApi | null>(null)
    const [options, setOptions] = useState<ShopProductApi[]>([])
    const [selected, setSelected] = useState<Record<string, number>>({})
    const [reviews, setReviews] = useState<ShopProductReviewApi[]>([])
    const [reviewsDialogOpen, setReviewsDialogOpen] = useState(false)
    const [reviewFilters, setReviewFilters] = useState<ProductReviewFilters>(DEFAULT_PRODUCT_REVIEW_FILTERS)
    const [profileAuthorName, setProfileAuthorName] = useState("")
    const [editingReviewId, setEditingReviewId] = useState<string | null>(null)
    const [editAuthor, setEditAuthor] = useState("")
    const [editText, setEditText] = useState("")
    const [editRating, setEditRating] = useState(5)
    const [reviewAuthor, setReviewAuthor] = useState("")
    const [reviewText, setReviewText] = useState("")
    const [reviewRating, setReviewRating] = useState(5)
    const [myLogin, setMyLogin] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [fulfillmentChannel, setFulfillmentChannel] = useState<ShopFulfillmentChannel>("DELIVERY")

    useEffect(() => {
        const sync = () => setLocale(getLocale())
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    useEffect(() => {
        const syncCity = () => {
            try {
                setCityId(normalizeStoredShopCityId(localStorage.getItem(CITY_STORAGE)))
            } catch {
                setCityId(DEFAULT_SHOP_CITY_ID)
            }
        }
        syncCity()
        window.addEventListener("sushiboss:city-changed", syncCity)
        return () => window.removeEventListener("sushiboss:city-changed", syncCity)
    }, [])

    useEffect(() => {
        const syncFulfillment = () =>
            setFulfillmentChannel(restoreStoredCartFulfillment(cityId).channel)
        syncFulfillment()
        window.addEventListener("storage", syncFulfillment)
        return () => window.removeEventListener("storage", syncFulfillment)
    }, [cityId])

    useEffect(() => {
        setMyLogin(getCurrentUserLogin())
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
        if (!token) {
            setProfileAuthorName("")
            setReviewAuthor("")
            return
        }
        let cancelled = false
        void (async () => {
            try {
                const me = await fetchJSON<{
                    firstName?: string | null
                    lastName?: string | null
                    login?: string | null
                }>(`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"}/api/v1/users/me`, undefined, true)
                if (cancelled) return
                const name = profileReviewAuthorName(me)
                setProfileAuthorName(name)
                setReviewAuthor(name)
            } catch {
                if (!cancelled) {
                    setProfileAuthorName("")
                }
            }
        })()
        return () => {
            cancelled = true
        }
    }, [])

    useEffect(() => {
        let cancelled = false
        void (async () => {
            try {
                setError(null)
                const [p, opts] = await Promise.all([
                    fetchShopProduct(productId, cityId),
                    fetchProductOptions(productId, cityId),
                ])
                if (cancelled) return
                setProduct(p)
                setOptions(opts)
            } catch (e) {
                if (cancelled) return
                setError(e instanceof Error ? e.message : "Load error")
            }
        })()
        return () => {
            cancelled = true
        }
    }, [productId, cityId])

    useEffect(() => {
        let cancelled = false
        void (async () => {
            try {
                const list = await fetchProductReviews(productId, 200)
                if (!cancelled) setReviews(dedupeProductReviews(list))
            } catch {
                if (!cancelled) setReviews([])
            }
        })()
        return () => {
            cancelled = true
        }
    }, [productId])

    useEffect(() => {
        setReviewsDialogOpen(false)
        setReviewFilters(DEFAULT_PRODUCT_REVIEW_FILTERS)
        setEditingReviewId(null)
    }, [productId])

    const optionsById = useMemo(() => new Map(options.map(x => [x.id, x])), [options])

    const grouped = useMemo(() => buildShopExtraOptionGroups(options), [options])

    const groupLabel = (groupId: string) => optionGroupLabel(groupId, t.shop.optionGroups)

    const selectedOptions = useMemo(
        () =>
            Object.entries(selected)
                .filter(([, q]) => q > 0)
                .map(([optionProductId, quantity]) => {
                    const opt = optionsById.get(optionProductId)
                    return {
                        groupId: optionGroupIdForProduct(optionProductId),
                        optionProductId,
                        quantity,
                        names: opt?.names,
                        optionNameSnapshot: opt ? productDisplayName(opt, locale) : undefined,
                    }
                }),
        [selected, locale, optionsById]
    )

    const selectedDelta = useMemo(
        () =>
            selectedOptions.reduce((s, so) => {
                const opt = optionsById.get(so.optionProductId)
                return s + (opt ? opt.priceCents * so.quantity : 0)
            }, 0),
        [selectedOptions, optionsById]
    )

    const lineId = useMemo(() => buildCartLineId(productId, selectedOptions), [productId, selectedOptions])

    useEffect(() => {
        if (!cartLineParam || !cartHydrated) return
        if (restoredCartLineRef.current === cartLineParam) return
        const line = lines.find(l => (l.id ?? l.productId) === cartLineParam)
        if (!line || line.productId !== productId) return
        setSelected(selectedOptionsToQuantityMap(line.selectedOptions))
        restoredCartLineRef.current = cartLineParam
    }, [cartHydrated, cartLineParam, lines, productId])

    const qty = lines.find(l => (l.id ?? l.productId) === lineId)?.quantity ?? 0
    const title = product ? productDisplayName(product, locale) : productId
    const displayWeightGrams = useMemo(
        () => (product ? resolveProductWeightGrams(product, title) : null),
        [product, title]
    )
    const baseUnit = product ? resolvePickupPromoUnitCents(product, fulfillmentChannel) : 0
    const unitPrice = baseUnit + selectedDelta
    const hasDiscount =
        product != null &&
        (isPickupPromoProductId(product.id)
            ? fulfillmentChannel === "PICKUP" && product.compareAtCents != null && product.compareAtCents > product.priceCents
            : product.compareAtCents != null && product.compareAtCents > product.priceCents)
    const discountPct = hasDiscount
        ? Math.round((1 - product!.priceCents / product!.compareAtCents!) * 100)
        : null
    const reviewsAverage = useMemo(() => averageProductReviewRating(reviews), [reviews])
    const reviewLabels = useMemo(() => productReviewLabels(locale), [locale])
    const legacyDescriptionText = useMemo(() => {
        const raw = pickLocalized(product?.descriptions, locale) || ""
        return removeDuplicatedWeightLine(raw, product?.weightGrams)
    }, [locale, product?.descriptions, product?.weightGrams])
    const productContent = useMemo(
        () => (product ? resolveProductContent(product) : null),
        [product]
    )
    const ingredientsText = useMemo(() => {
        return (pickLocalized(product?.ingredients, locale) || "").trim()
    }, [locale, product?.ingredients])

    const addCurrent = () => {
        if (!product) return
        const base = cartLineFromShopProduct(product, title, fulfillmentChannel)
        addProduct({
            ...base,
            id: lineId,
            unitPriceCents: unitPrice,
            selectedOptions,
            quantity: 1,
        })
    }

    const submitReview = async () => {
        const text = reviewText.trim()
        const author = reviewAuthor.trim() || profileAuthorName.trim() || reviewLabels.guest
        if (!text) return
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
        if (!token) return
        const created = await fetchJSON<ShopProductReviewApi>(`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"}/api/v1/shop/reviews`, {
            method: "POST",
            body: JSON.stringify({
                productId,
                rating: Math.max(1, Math.min(5, reviewRating)),
                text,
                authorName: author,
            }),
        })
        setReviews(prev => dedupeProductReviews([created, ...prev.filter(r => r.id !== created.id)]))
        setReviewText("")
        setReviewAuthor(profileAuthorName)
        setReviewRating(5)
    }

    const startEdit = (review: ShopProductReviewApi) => {
        setEditingReviewId(review.id)
        setEditAuthor(review.authorName)
        setEditText(review.text)
        setEditRating(review.rating)
    }

    const cancelEdit = () => {
        setEditingReviewId(null)
        setEditAuthor("")
        setEditText("")
        setEditRating(5)
    }

    const saveEdit = async (reviewId: string) => {
        const text = editText.trim()
        const author = editAuthor.trim()
        if (!text) return
        const updated = await fetchJSON<ShopProductReviewApi>(`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"}/api/v1/shop/reviews/${encodeURIComponent(reviewId)}`, {
            method: "PATCH",
            body: JSON.stringify({
                text,
                rating: Math.max(1, Math.min(5, editRating)),
                authorName: author,
            }),
        })
        setReviews(prev => prev.map(r => (r.id === reviewId ? updated : r)))
        cancelEdit()
    }

    const deleteReview = async (reviewId: string) => {
        await fetchJSON<void>(`${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"}/api/v1/shop/reviews/${encodeURIComponent(reviewId)}`, {
            method: "DELETE",
        })
        setReviews(prev => prev.filter(r => r.id !== reviewId))
        if (editingReviewId === reviewId) {
            cancelEdit()
        }
    }

    if (error) {
        return <div className="p-6 text-rose-600">{error}</div>
    }
    if (!product) {
        return <div className="p-6 text-zinc-500">{t.common.loading}</div>
    }

    return (
        <div className="relative flex min-h-full w-full flex-1 flex-col">
            <CategoryRail
                mode="desktop"
                categories={t.shop.categories}
                active={(product.category as "sets" | "fishDogs" | "rolls" | "sushi" | "burgers" | "drinks" | "extras") ?? "sets"}
                onChange={() => {}}
                linkHrefFor={id => `/shop/${id}`}
            />
            <div className="flex min-h-0 flex-1 flex-col md:flex-row md:items-start">
                <div className="hidden shrink-0 border-black/10 dark:border-sushiboss-ash/10 md:block md:w-[4.5rem]" aria-hidden />
                <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
                    <Link href={`/shop/${product.category}`} className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900 dark:text-sushiboss-ash">
                        <ChevronLeft size={16} /> {t.common.back}
                    </Link>
                    <div className="grid gap-4 overflow-hidden rounded-2xl border border-black/10 bg-zinc-100/90 p-3 dark:border-sushiboss-ash/15 dark:bg-[#0f1612] sm:p-4 md:grid-cols-[360px_minmax(0,1fr)] md:gap-6">
                        <div>
                            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-zinc-200 dark:bg-black/50">
                                <Image src={product.imagePath} alt={title} fill className="object-cover" />
                                <ProductImageBadges
                                    discountPercent={
                                        product.category === "sets" && hasDiscount ? discountPct : null
                                    }
                                    newProduct={product.newProduct}
                                    discountLabel={t.shop.discountPercent.replace(
                                        "{percent}",
                                        String(discountPct ?? "")
                                    )}
                                    newLabel={t.shop.newProductBadge}
                                />
                            </div>
                            <div className="mt-3 rounded-xl border border-black/10 bg-zinc-100/75 p-3 dark:border-sushiboss-ash/15 dark:bg-[#121b16]">
                                <p className="text-sm font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                    {reviewLabels.title} ({reviews.length})
                                </p>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-600 dark:text-sushiboss-ash">
                                    <span>
                                        {reviewLabels.average}:{" "}
                                        {reviewsAverage > 0 ? `${reviewsAverage} ★` : "—"}
                                    </span>
                                    {reviews.length > 0 ? (
                                        <button
                                            type="button"
                                            onClick={() => setReviewsDialogOpen(true)}
                                            className="font-medium text-sushiboss-brown underline-offset-2 hover:underline dark:text-red-200"
                                        >
                                            {reviewLabels.showAll}
                                        </button>
                                    ) : null}
                                </div>
                                <div className="mt-3 space-y-2 border-t border-black/10 pt-3 dark:border-sushiboss-ash/15">
                                    <input
                                        value={reviewAuthor}
                                        onChange={e => setReviewAuthor(e.target.value)}
                                        placeholder={reviewLabels.author}
                                        className="w-full rounded-lg border border-black/15 bg-white/90 px-2.5 py-2 text-xs outline-none dark:border-sushiboss-ash/25 dark:bg-[#0f1612]"
                                    />
                                    <textarea
                                        value={reviewText}
                                        onChange={e => setReviewText(e.target.value)}
                                        placeholder={reviewLabels.text}
                                        rows={3}
                                        className="w-full resize-none rounded-lg border border-black/15 bg-white/90 px-2.5 py-2 text-xs outline-none dark:border-sushiboss-ash/25 dark:bg-[#0f1612]"
                                    />
                                    <div className="flex items-center justify-between gap-2">
                                        <StarRatingPicker
                                            value={reviewRating}
                                            onChange={setReviewRating}
                                            groupAriaLabel={formatReviewRatingAria(
                                                reviewLabels.ratingGroupAria,
                                                reviewRating
                                            )}
                                            starAriaLabel={value =>
                                                formatReviewRatingAria(reviewLabels.ratingStarAria, value)
                                            }
                                        />
                                        <button
                                            type="button"
                                            onClick={() => void submitReview()}
                                            className="rounded-lg border border-red-500/50 bg-red-500/15 px-3 py-2 text-xs font-semibold text-zinc-900 dark:text-sushiboss-dust"
                                        >
                                            {reviewLabels.submit}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <ProductReviewsDialog
                                open={reviewsDialogOpen}
                                onClose={() => setReviewsDialogOpen(false)}
                                reviews={reviews}
                                locale={locale}
                                filters={reviewFilters}
                                onFiltersChange={setReviewFilters}
                                myLogin={myLogin}
                                editingReviewId={editingReviewId}
                                editAuthor={editAuthor}
                                editText={editText}
                                editRating={editRating}
                                onEditAuthorChange={setEditAuthor}
                                onEditTextChange={setEditText}
                                onEditRatingChange={setEditRating}
                                onStartEdit={startEdit}
                                onCancelEdit={cancelEdit}
                                onSaveEdit={reviewId => void saveEdit(reviewId)}
                                onDeleteReview={reviewId => void deleteReview(reviewId)}
                            />
                        </div>
                        <div className="min-w-0 space-y-4">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <h1 className="text-2xl font-semibold text-zinc-900 dark:text-sushiboss-dust">{title}</h1>
                                <span className="text-xs text-zinc-600 dark:text-sushiboss-ash">
                                    {reviewLabels.average}: {reviewsAverage > 0 ? `${reviewsAverage} ★` : "—"} ({reviews.length})
                                </span>
                            </div>
                            {displayWeightGrams != null ? (
                                <p className="text-sm tabular-nums text-sushiboss-brown dark:text-red-200/90">
                                    {formatShopWeightGrams(displayWeightGrams, locale)}
                                </p>
                            ) : null}
                            {productContent ? (
                                <SetProductContent
                                    content={productContent}
                                    compositionTitle={t.shop.ingredientsTitle}
                                    setIncludedLabels={t.shop.setIncluded}
                                    locale={locale}
                                />
                            ) : legacyDescriptionText ? (
                                <ProductDescriptionCopy
                                    text={legacyDescriptionText}
                                    locale={locale}
                                    setIncludedLabels={t.shop.setIncluded}
                                />
                            ) : null}
                            {ingredientsText ? (
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-sushiboss-ash/80">
                                        {t.shop.ingredientsTitle}
                                    </p>
                                    <p className="mt-1 whitespace-pre-line text-sm text-zinc-700 dark:text-sushiboss-ash">
                                        {ingredientsText}
                                    </p>
                                </div>
                            ) : null}
                            {grouped.map(group => {
                                const groupMax = maxOptionQuantityForGroup(group.id)
                                return (
                                <div key={group.id} className="space-y-2">
                                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                        {groupLabel(group.id)}
                                    </h3>
                                    <div className="custom-scrollbar -mx-1 flex snap-x snap-mandatory gap-2.5 overflow-x-auto overflow-y-hidden px-1 pb-2">
                                        {group.items.map(opt => {
                                            const oq = selected[opt.id] ?? 0
                                            return (
                                                <ProductExtraOptionCard
                                                    key={opt.id}
                                                    option={opt}
                                                    locale={locale}
                                                    quantity={oq}
                                                    addLabel={t.shop.addExtraShort}
                                                    onAdd={() =>
                                                        setSelected(prev => ({
                                                            ...prev,
                                                            [opt.id]: 1,
                                                        }))
                                                    }
                                                    onIncrement={() =>
                                                        setSelected(prev => ({
                                                            ...prev,
                                                            [opt.id]: Math.min(
                                                                groupMax,
                                                                (prev[opt.id] ?? 0) + 1
                                                            ),
                                                        }))
                                                    }
                                                    maxQuantity={groupMax}
                                                    onDecrement={() =>
                                                        setSelected(prev => ({
                                                            ...prev,
                                                            [opt.id]: Math.max(0, (prev[opt.id] ?? 0) - 1),
                                                        }))
                                                    }
                                                />
                                            )
                                        })}
                                    </div>
                                </div>
                                )
                            })}
                        </div>
                        <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] z-10 mt-4 w-full md:col-span-2">
                            <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-black/10 bg-zinc-100/95 p-3 shadow-md dark:border-sushiboss-ash/15 dark:bg-[#0f1612]/95">
                                <div className="text-2xl font-bold text-zinc-900 dark:text-sushiboss-dust">
                                    {formatCzkFromCents(unitPrice)}
                                </div>
                                <ShopLineQtyControl
                                    quantity={qty}
                                    addLabel={t.shop.addToCart}
                                    removeLabel={t.shop.cartRemoveLine}
                                    onAdd={addCurrent}
                                    onIncrement={() => (qty < 1 ? addCurrent() : changeQty(lineId, 1))}
                                    onDecrement={() => changeQty(lineId, -1)}
                                    onRemove={() => remove(lineId)}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}


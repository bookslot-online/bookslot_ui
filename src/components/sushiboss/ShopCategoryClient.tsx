"use client"

import { useCallback, useContext, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { I18nContext, useTranslation } from "@/lib/i18n/useTranslation"
import type { Locale } from "@/lib/i18n/types"
import { getLocale } from "@/lib/i18n"
import type { CategoryId } from "@/components/sushiboss/CategoryRail"
import { CategoryRail } from "@/components/sushiboss/CategoryRail"
import { HeroCarousel } from "@/components/sushiboss/HeroCarousel"
import { ProductDetailDialog } from "@/components/sushiboss/ProductDetailDialog"
import { useCart } from "@/context/CartContext"
import {
    fetchShopCatalog,
    productDisplayName,
    type ShopProductApi,
} from "@/lib/sushiboss/shopApi"
import { formatShopWeightGrams, resolveProductWeightGrams } from "@/lib/sushiboss/shopWeight"
import type { ShopCityId } from "@/lib/i18n/types"
import { DEFAULT_SHOP_CITY_ID, normalizeStoredShopCityId } from "@/lib/i18n/types"
import { ShopCartFab } from "@/components/sushiboss/ShopCartFab"
import { ShopLineQtyControl } from "@/components/sushiboss/ShopLineQtyControl"
import { ProductImageBadges } from "@/components/sushiboss/ProductImageBadges"
import { ShopProductCardPrice } from "@/components/sushiboss/ShopProductCardPrice"
import { ShopProductCardSkeletonGrid } from "@/components/sushiboss/ShopProductCardSkeleton"
import { CatalogToolbar } from "@/components/sushiboss/CatalogToolbar"
import {
    catalogFiltersForCategory,
    type ShopCatalogFilterId,
} from "@/lib/sushiboss/shopCatalogFilters"
import { DEFAULT_CATALOG_SORT, type ShopCatalogSortId } from "@/lib/sushiboss/shopCatalogSort"
import { applyCatalogView } from "@/lib/sushiboss/shopCatalogView"
import { shopCategoryApiSlug, shopCategoryFixedFilter } from "@/lib/sushiboss/shopCategoryCatalog"
import { sortByRollsPromo99Order } from "@/lib/sushiboss/shopRollsPromo99"

const CITY_STORAGE = "sushiboss_city"

function normalizeCity(raw: string | null): ShopCityId {
    return normalizeStoredShopCityId(raw)
}

export function ShopCategoryClient({ category }: { category: CategoryId }) {
    const { initialLocale } = useContext(I18nContext)
    const t = useTranslation()
    const [cityId, setCityId] = useState<ShopCityId>(DEFAULT_SHOP_CITY_ID)
    const [catalogSource, setCatalogSource] = useState<ShopProductApi[]>([])
    const [activeFilter, setActiveFilter] = useState<ShopCatalogFilterId | null>(null)
    const [searchQuery, setSearchQuery] = useState("")
    const [sort, setSort] = useState<ShopCatalogSortId>(DEFAULT_CATALOG_SORT)
    const [catalogLoading, setCatalogLoading] = useState(false)
    const [loadError, setLoadError] = useState<string | null>(null)
    const [dialogProduct, setDialogProduct] = useState<ShopProductApi | null>(null)
    const { addProduct, setQty, changeQty, remove, lines } = useCart()

    /** SSR must match cookie/header (see RootLayout); never default to `uk` or catalog titles ignore `names.cs`. */
      const [locale, setLoc] = useState<Locale>(initialLocale ?? "en")
    useEffect(() => {
        const sync = () => setLoc(getLocale())
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    useEffect(() => {
        const syncCity = () => {
            try {
                setCityId(normalizeCity(localStorage.getItem(CITY_STORAGE)))
            } catch {
                /* ignore */
            }
        }
        syncCity()
        window.addEventListener("sushiboss:city-changed", syncCity)
        return () => window.removeEventListener("sushiboss:city-changed", syncCity)
    }, [])

    useEffect(() => {
        setActiveFilter(null)
        setSearchQuery("")
        setSort(DEFAULT_CATALOG_SORT)
    }, [category])

    const quickFilters = catalogFiltersForCategory(category)

    const products = useMemo(() => {
        const base =
            category === "rolls99"
                ? sortByRollsPromo99Order(catalogSource)
                : catalogSource
        return applyCatalogView(base, searchQuery, sort, locale)
    }, [catalogSource, searchQuery, sort, locale, category])

    const catalogApiCategory = shopCategoryApiSlug(category)
    const pinnedFilter = shopCategoryFixedFilter(category)

    useEffect(() => {
        let cancelled = false
        setCatalogLoading(true)
        ;(async () => {
            try {
                setLoadError(null)
                const list = await fetchShopCatalog(cityId, catalogApiCategory, {
                    filter: pinnedFilter ?? activeFilter,
                })
                if (!cancelled) setCatalogSource(list)
            } catch (e) {
                if (!cancelled) setLoadError(e instanceof Error ? e.message : "Load error")
            } finally {
                if (!cancelled) setCatalogLoading(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [cityId, catalogApiCategory, category, activeFilter, pinnedFilter])

    const onAddFromCard = useCallback(
        (p: ShopProductApi) => {
            addProduct({
                productId: p.id,
                unitPriceCents: p.priceCents,
                nameSnapshot: productDisplayName(p, locale),
                imagePath: p.imagePath,
                quantity: 1,
            })
        },
        [addProduct, locale]
    )

    return (
        <div className="relative flex min-h-full w-full flex-1 flex-col">
            <CategoryRail
                mode="desktop"
                categories={t.shop.categories}
                active={category}
                onChange={() => {}}
                linkHrefFor={id => `/shop/${id}`}
            />
            <div className="relative z-10 flex w-full flex-1 flex-col">
                <div className="flex min-h-0 flex-1 flex-col md:flex-row md:items-start">
                    <div
                        className="hidden shrink-0 border-black/10 dark:border-sushiboss-ash/10 md:block md:w-[4.5rem]"
                        aria-hidden
                    />
                    <div className="flex min-w-0 flex-1 flex-col py-4 pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] sm:px-5 sm:py-6 lg:px-8">
                        <div className="relative mx-auto w-full max-w-6xl flex-1 space-y-8 pb-[max(7rem,env(safe-area-inset-bottom,0px)+5.5rem)] md:pb-32">
                            <header className="space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sushiboss-brown">
                                    Sushiboss
                                </p>
                                <h1 className="text-[1.65rem] font-semibold leading-[1.15] tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-4xl md:text-5xl">
                                    {t.shop.heroTitle}
                                </h1>
                                <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash sm:text-base">
                                    {t.shop.heroSubtitle}
                                </p>
                            </header>
                            <HeroCarousel />
                            <section className="scroll-mt-[calc(var(--app-header-height)+env(safe-area-inset-top,0px)+0.5rem)] space-y-5">
                                <div className="space-y-3 border-b border-black/10 pb-3 dark:border-sushiboss-ash/10">
                                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust sm:text-xl">
                                        {category === "sets"
                                            ? t.shop.setsSection
                                            : t.shop.categories[category]}
                                    </h2>
                                    <CatalogToolbar
                                        searchQuery={searchQuery}
                                        onSearchQueryChange={setSearchQuery}
                                        searchPlaceholder={t.shop.catalogSearch.placeholder}
                                        searchAriaLabel={t.shop.catalogSearch.ariaLabel}
                                        sort={sort}
                                        onSortChange={setSort}
                                        sortLabels={t.shop.catalogSort}
                                        quickFilters={quickFilters}
                                        activeFilter={activeFilter}
                                        quickFilterLabels={t.shop.quickFilters}
                                        quickFiltersAllLabel={t.shop.quickFilters.all}
                                        onFilterChange={setActiveFilter}
                                    />
                                </div>
                                {loadError ? (
                                    <p className="text-sm text-rose-600">{loadError}</p>
                                ) : catalogLoading && products.length === 0 ? (
                                    <ShopProductCardSkeletonGrid count={6} />
                                ) : !catalogLoading && products.length === 0 ? (
                                    <p className="py-8 text-center text-sm text-zinc-500 dark:text-sushiboss-ash">
                                        {t.shop.catalogSearch.noResults}
                                    </p>
                                ) : (
                                    <motion.div
                                        className={[
                                            "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
                                            catalogLoading ? "pointer-events-none" : "",
                                        ].join(" ")}
                                        animate={{ opacity: catalogLoading ? 0.5 : 1 }}
                                        transition={{ duration: 0.22, ease: "easeInOut" }}
                                    >
                                        {products.map(p => {
                                                const linesByProduct = lines.filter(l => l.productId === p.id)
                                                const qty = linesByProduct.reduce((s, l) => s + l.quantity, 0)
                                                const firstLineId = linesByProduct[0]?.id
                                                const title = productDisplayName(p, locale)
                                                const displayWeightGrams = resolveProductWeightGrams(p, title)
                                                const hasDiscount =
                                                    p.compareAtCents != null && p.compareAtCents > p.priceCents
                                                const discountPct = hasDiscount
                                                    ? Math.round((1 - p.priceCents / p.compareAtCents!) * 100)
                                                    : null
                                                return (
                                                    <article
                                                        key={p.id}
                                                        className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-black/12 bg-zinc-100 shadow-md shadow-black/10 transition hover:border-sushiboss-brown/35 dark:border-sushiboss-ash/20 dark:bg-[#0f1612] dark:shadow-black/40 dark:hover:border-sushiboss-brown/40"
                                                    >
                                                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-200 ring-1 ring-inset ring-black/5 transition group-hover:ring-sushiboss-brown/35 dark:bg-black/50 dark:ring-white/5 dark:group-hover:ring-sushiboss-brown/30">
                                                            <Image
                                                                src={p.imagePath}
                                                                alt={title}
                                                                fill
                                                                className="object-cover transition duration-500 group-hover:scale-[1.03]"
                                                                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                            />
                                                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-zinc-100/95 to-transparent dark:from-[#0f1612]/95" />
                                                            <ProductImageBadges
                                                                discountPercent={
                                                                    category === "sets" && hasDiscount ? discountPct : null
                                                                }
                                                                newProduct={p.newProduct}
                                                                discountLabel={t.shop.discountPercent.replace(
                                                                    "{percent}",
                                                                    String(discountPct ?? "")
                                                                )}
                                                                newLabel={t.shop.newProductBadge}
                                                            />
                                                        </div>
                                                        <div className="flex flex-1 flex-col gap-3 border-t border-black/8 bg-zinc-100 p-4 sm:p-5 dark:border-sushiboss-ash/10 dark:bg-[#0f1612]">
                                                            <div className="flex items-start justify-between gap-3">
                                                                <div className="min-w-0 flex-1">
                                                                    <h3 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                                                                        <Link
                                                                            href={`/shop/product/${encodeURIComponent(p.id)}`}
                                                                            className="after:absolute after:inset-0 after:z-[1]"
                                                                        >
                                                                            {title}
                                                                        </Link>
                                                                    </h3>
                                                                    {displayWeightGrams != null ? (
                                                                        <p className="mt-1 text-sm font-medium tabular-nums text-sushiboss-brown dark:text-red-200/95">
                                                                            {formatShopWeightGrams(displayWeightGrams, locale)}
                                                                        </p>
                                                                    ) : null}
                                                                    {p.averageRating != null && (p.reviewCount ?? 0) > 0 ? (
                                                                        <p className="mt-1 text-xs font-medium text-amber-700 dark:text-amber-300/90">
                                                                            ★ {p.averageRating.toFixed(1)}
                                                                            <span className="ml-1 text-zinc-500 dark:text-sushiboss-ash">
                                                                                ({p.reviewCount})
                                                                            </span>
                                                                        </p>
                                                                    ) : null}
                                                                </div>
                                                                <ShopProductCardPrice
                                                                    priceCents={p.priceCents}
                                                                    compareAtCents={p.compareAtCents}
                                                                    hasDiscount={hasDiscount}
                                                                    promoPriceLabel={t.shop.promoPriceLabel}
                                                                />
                                                            </div>
                                                            <div className="relative z-[2] mt-auto flex justify-end pt-1">
                                                                <ShopLineQtyControl
                                                                    quantity={qty}
                                                                    addLabel={t.shop.addToCart}
                                                                    removeLabel={t.shop.cartRemoveLine}
                                                                    onAdd={() => onAddFromCard(p)}
                                                                    onIncrement={() =>
                                                                        qty < 1
                                                                            ? onAddFromCard(p)
                                                                            : firstLineId
                                                                              ? changeQty(firstLineId, 1)
                                                                              : onAddFromCard(p)
                                                                    }
                                                                    onDecrement={() => firstLineId && changeQty(firstLineId, -1)}
                                                                    onRemove={() => firstLineId && remove(firstLineId)}
                                                                />
                                                            </div>
                                                        </div>
                                                    </article>
                                                )
                                            })}
                                    </motion.div>
                                )}
                            </section>
                        </div>
                    </div>
                </div>
            </div>
            <ProductDetailDialog
                product={dialogProduct}
                locale={locale}
                open={dialogProduct != null}
                onClose={() => setDialogProduct(null)}
                quantityInCart={
                    dialogProduct ? lines.filter(l => l.productId === dialogProduct.id).reduce((s, l) => s + l.quantity, 0) : 0
                }
                onAdd={() => dialogProduct && onAddFromCard(dialogProduct)}
                onIncrement={() => {
                    if (!dialogProduct) return
                    const productLines = lines.filter(l => l.productId === dialogProduct.id)
                    const q = productLines.reduce((s, l) => s + l.quantity, 0)
                    if (q < 1) onAddFromCard(dialogProduct)
                    else if (productLines[0]?.id) changeQty(productLines[0].id, 1)
                }}
                onDecrement={() => {
                    if (!dialogProduct) return
                    const productLines = lines.filter(l => l.productId === dialogProduct.id)
                    if (productLines[0]?.id) changeQty(productLines[0].id, -1)
                }}
                removeLabel={t.shop.cartRemoveLine}
                onRemoveFromCart={() => {
                    if (!dialogProduct) return
                    const productLines = lines.filter(l => l.productId === dialogProduct.id)
                    for (const line of productLines) {
                        if (line.id) remove(line.id)
                    }
                }}
            />
            <ShopCartFab />
        </div>
    )
}

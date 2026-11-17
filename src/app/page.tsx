"use client"

import Image from "next/image"
import Link from "next/link"
import { useContext, useEffect, useMemo, useState } from "react"
import { HeroCarousel } from "@/components/sushiboss/HeroCarousel"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"
import { ShopCartFab } from "@/components/sushiboss/ShopCartFab"
import { ShopLineQtyControl } from "@/components/sushiboss/ShopLineQtyControl"
import { ProductImageBadges } from "@/components/sushiboss/ProductImageBadges"
import { ShopProductCardPrice } from "@/components/sushiboss/ShopProductCardPrice"
import { useCart } from "@/context/CartContext"
import { getLocale } from "@/lib/i18n"
import type { Locale } from "@/lib/i18n/types"
import { DEFAULT_SHOP_CITY_ID, normalizeStoredShopCityId, type ShopCityId } from "@/lib/i18n/types"
import { I18nContext, useTranslation } from "@/lib/i18n/useTranslation"
import {
    fetchShopCatalog,
    HOME_CATALOG_PREVIEW_LIMIT,
    productDisplayName,
    type ShopProductApi,
} from "@/lib/sushiboss/shopApi"
import { formatShopWeightGrams, resolveProductWeightGrams } from "@/lib/sushiboss/shopWeight"

type ShowcaseCategory = Exclude<CategoryId, "drinks" | "extras">

const SHOWCASE_ORDER: ShowcaseCategory[] = ["sets", "fishDogs", "rolls", "sushi", "burgers"]
const CITY_STORAGE = "sushiboss_city"

function normalizeCity(raw: string | null): ShopCityId {
    return normalizeStoredShopCityId(raw)
}

export default function Home() {
    const { initialLocale } = useContext(I18nContext)
    const t = useTranslation()
    const [category, setCategory] = useState<CategoryId>("sets")
    const [cityId, setCityId] = useState<ShopCityId>(DEFAULT_SHOP_CITY_ID)
    const [catalogByCategory, setCatalogByCategory] = useState<Partial<Record<ShowcaseCategory, ShopProductApi[]>>>({})
    const { lines, addProduct, changeQty, remove } = useCart()

    const cartQtyByProductId = useMemo(() => {
        const map = new Map<string, { qty: number; firstLineId?: string }>()
        for (const line of lines) {
            const prev = map.get(line.productId)
            map.set(line.productId, {
                qty: (prev?.qty ?? 0) + line.quantity,
                firstLineId: prev?.firstLineId ?? line.id,
            })
        }
        return map
    }, [lines])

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
        let cancelled = false
        ;(async () => {
            try {
                const entries = await Promise.all(
                    SHOWCASE_ORDER.map(async sectionId => {
                        const list = await fetchShopCatalog(cityId, sectionId)
                        return [sectionId, list] as const
                    })
                )
                if (cancelled) return
                setCatalogByCategory(Object.fromEntries(entries))
            } catch {
                if (!cancelled) setCatalogByCategory({})
            }
        })()
        return () => {
            cancelled = true
        }
    }, [cityId])

    return (
        <div className="relative flex min-h-full w-full flex-1 flex-col">
            <CategoryRail
                mode="desktop"
                categories={t.shop.categories}
                active={category}
                onChange={setCategory}
                linkHrefFor={id => `/shop/${id}`}
            />
            <div className="relative z-10 flex w-full flex-1 flex-col">
                <div className="flex min-h-0 flex-1 flex-col md:flex-row md:items-start">
                    <div
                        className="hidden shrink-0 border-black/10 dark:border-sushiboss-ash/10 md:block md:w-[4.5rem]"
                        aria-hidden
                    />

                    <div className="flex min-w-0 flex-1 flex-col py-4 pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] sm:px-5 sm:py-6 lg:px-8">
                        <div className="mx-auto w-full max-w-6xl flex-1 space-y-8 pb-[max(7rem,env(safe-area-inset-bottom,0px)+5.5rem)] md:pb-32">
                            <header className="space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sushiboss-brown">
                                    {t.common.appName}
                                </p>
                                <h1 className="text-[1.65rem] font-semibold leading-[1.15] tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-4xl md:text-5xl">
                                    {t.shop.heroTitle}
                                </h1>
                                <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash sm:text-base">
                                    {t.shop.heroSubtitle}
                                </p>
                            </header>

                            <HeroCarousel />

                            {SHOWCASE_ORDER.map(sectionId => {
                                const allProducts = catalogByCategory[sectionId] ?? []
                                const products = allProducts.slice(0, HOME_CATALOG_PREVIEW_LIMIT)
                                const sectionTitle =
                                    sectionId === "sets" ? t.shop.setsSection : t.shop.categories[sectionId]

                                return (
                                    <section
                                        key={sectionId}
                                        id={sectionId}
                                        className="scroll-mt-[calc(var(--app-header-height)+env(safe-area-inset-top,0px)+0.5rem)] space-y-5 [content-visibility:auto] [contain-intrinsic-size:auto_520px]"
                                    >
                                        <div className="flex flex-col gap-2 border-b border-black/10 pb-3 dark:border-sushiboss-ash/10 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                                            <div className="min-w-0 space-y-1.5">
                                                <h2 className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust sm:text-xl">
                                                    {sectionTitle}
                                                </h2>
                                                <p className="text-xs uppercase tracking-[0.18em] text-sushiboss-brown/85">
                                                    {t.shop.showcasePopular}
                                                </p>
                                            </div>
                                            <Link
                                                href={`/shop/${sectionId}`}
                                                className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-sushiboss-brown transition hover:text-sushiboss-chestnut dark:text-red-200/95 sm:text-xs"
                                            >
                                                {sectionTitle} →
                                            </Link>
                                        </div>

                                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                                            {products.map(p => {
                                                const title = productDisplayName(p, locale)
                                                const displayWeightGrams = resolveProductWeightGrams(p, title)
                                                const hasDiscount =
                                                    p.compareAtCents != null && p.compareAtCents > p.priceCents
                                                const discountPct = hasDiscount
                                                    ? Math.round((1 - p.priceCents / p.compareAtCents!) * 100)
                                                    : null
                                                const cartLine = cartQtyByProductId.get(p.id)
                                                const qty = cartLine?.qty ?? 0
                                                const firstLineId = cartLine?.firstLineId

                                                return (
                                                    <article
                                                        key={p.id}
                                                        className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-black/12 bg-zinc-100 shadow-md shadow-black/10 transition hover:border-sushiboss-brown/35 active:border-sushiboss-brown/25 dark:border-sushiboss-ash/20 dark:bg-[#0f1612] dark:shadow-black/40 dark:hover:border-sushiboss-brown/40"
                                                    >
                                                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-200 ring-1 ring-inset ring-black/5 transition group-hover:ring-sushiboss-brown/35 dark:bg-black/50 dark:ring-white/5 dark:group-hover:ring-sushiboss-brown/30">
                                                            <Image
                                                                src={p.imagePath}
                                                                alt={title}
                                                                fill
                                                                className="object-cover transition duration-500 motion-safe:group-hover:scale-[1.03]"
                                                                sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                            />
                                                            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-zinc-100/95 to-transparent dark:from-[#0f1612]/95" />
                                                            <ProductImageBadges
                                                                discountPercent={
                                                                    sectionId === "sets" && hasDiscount ? discountPct : null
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
                                                                    onAdd={() =>
                                                                        addProduct({
                                                                            productId: p.id,
                                                                            unitPriceCents: p.priceCents,
                                                                            nameSnapshot: title,
                                                                            imagePath: p.imagePath,
                                                                            quantity: 1,
                                                                        })
                                                                    }
                                                                    onIncrement={() =>
                                                                        qty < 1
                                                                            ? addProduct({
                                                                                  productId: p.id,
                                                                                  unitPriceCents: p.priceCents,
                                                                                  nameSnapshot: title,
                                                                                  imagePath: p.imagePath,
                                                                                  quantity: 1,
                                                                              })
                                                                            : firstLineId
                                                                              ? changeQty(firstLineId, 1)
                                                                              : undefined
                                                                    }
                                                                    onDecrement={() =>
                                                                        firstLineId && changeQty(firstLineId, -1)
                                                                    }
                                                                    onRemove={() => firstLineId && remove(firstLineId)}
                                                                />
                                                            </div>
                                                        </div>
                                                    </article>
                                                )
                                            })}
                                        </div>
                                    </section>
                                )
                            })}
                        </div>
                    </div>
                </div>
            </div>

            <ShopCartFab />
        </div>
    )
}

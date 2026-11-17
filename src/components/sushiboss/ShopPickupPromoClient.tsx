"use client"

import { useCallback, useContext, useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { Store, Truck } from "lucide-react"
import clsx from "clsx"
import { CategoryRail } from "@/components/sushiboss/CategoryRail"
import { ProductImageBadges } from "@/components/sushiboss/ProductImageBadges"
import { ShopProductCardSkeletonGrid } from "@/components/sushiboss/ShopProductCardSkeleton"
import { ShopCartFab } from "@/components/sushiboss/ShopCartFab"
import { ShopLineQtyControl } from "@/components/sushiboss/ShopLineQtyControl"
import { ShopPickupPromoProductPrice } from "@/components/sushiboss/ShopPickupPromoProductPrice"
import { I18nContext, useTranslation } from "@/lib/i18n/useTranslation"
import type { Locale } from "@/lib/i18n/types"
import { getLocale } from "@/lib/i18n"
import { DEFAULT_SHOP_CITY_ID, normalizeStoredShopCityId, type ShopCityId } from "@/lib/i18n/types"
import { useCart } from "@/context/CartContext"
import {
    cartLineFromShopProduct,
    pickupPromoDeliveryUnitCents,
} from "@/lib/sushiboss/cartPickupPromo"
import { restoreStoredCartFulfillment } from "@/lib/sushiboss/cartFulfillmentStorage"
import {
    fetchShopCatalog,
    productDisplayName,
    type ShopProductApi,
} from "@/lib/sushiboss/shopApi"
import { formatShopWeightGrams, resolveProductWeightGrams } from "@/lib/sushiboss/shopWeight"
import { PICKUP_PROMO_SET_FILTER, sortByPickupPromoDisplayOrder } from "@/lib/sushiboss/shopPickupPromo"
import type { ShopFulfillmentChannel } from "@/lib/sushiboss/shopFulfillmentSchedule"

const CITY_STORAGE = "sushiboss_city"

export function ShopPickupPromoClient() {
    const { initialLocale } = useContext(I18nContext)
    const t = useTranslation()
    const pp = t.shop.pickupPromo
    const [cityId, setCityId] = useState<ShopCityId>(DEFAULT_SHOP_CITY_ID)
    const [products, setProducts] = useState<ShopProductApi[]>([])
    const [loadError, setLoadError] = useState<string | null>(null)
    const [loading, setLoading] = useState(true)
    const [fulfillmentChannel, setFulfillmentChannel] = useState<ShopFulfillmentChannel>("PICKUP")
    const { addProduct, changeQty, remove, lines } = useCart()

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
                setCityId(normalizeStoredShopCityId(localStorage.getItem(CITY_STORAGE)))
            } catch {
                /* ignore */
            }
        }
        syncCity()
        window.addEventListener("sushiboss:city-changed", syncCity)
        return () => window.removeEventListener("sushiboss:city-changed", syncCity)
    }, [])

    useEffect(() => {
        const syncFulfillment = () => {
            setFulfillmentChannel(restoreStoredCartFulfillment(cityId).channel)
        }
        syncFulfillment()
        window.addEventListener("storage", syncFulfillment)
        window.addEventListener("sushiboss:cart-fulfillment-changed", syncFulfillment)
        return () => {
            window.removeEventListener("storage", syncFulfillment)
            window.removeEventListener("sushiboss:cart-fulfillment-changed", syncFulfillment)
        }
    }, [cityId])

    useEffect(() => {
        let cancelled = false
        setLoading(true)
        ;(async () => {
            try {
                setLoadError(null)
                const list = await fetchShopCatalog(cityId, "sets", { filter: PICKUP_PROMO_SET_FILTER })
                if (!cancelled) setProducts(sortByPickupPromoDisplayOrder(list))
            } catch (e) {
                if (!cancelled) setLoadError(e instanceof Error ? e.message : "Load error")
            } finally {
                if (!cancelled) setLoading(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [cityId])

    const onAdd = useCallback(
        (p: ShopProductApi) => {
            const payload = cartLineFromShopProduct(p, productDisplayName(p, locale), fulfillmentChannel)
            addProduct({ ...payload, quantity: 1 })
        },
        [addProduct, fulfillmentChannel, locale]
    )

    const channelBanner = useMemo(() => {
        const pickup = fulfillmentChannel === "PICKUP"
        return {
            pickup,
            label: pickup ? pp.channelPickupActive : pp.channelDeliveryActive,
            Icon: pickup ? Store : Truck,
        }
    }, [fulfillmentChannel, pp.channelDeliveryActive, pp.channelPickupActive])

    return (
        <div className="relative flex min-h-full w-full flex-1 flex-col">
            <CategoryRail
                mode="desktop"
                categories={t.shop.categories}
                active="pickupPromo"
                onChange={() => {}}
                linkHrefFor={id => `/shop/${id}`}
            />
            <div className="relative z-10 flex w-full flex-1 flex-col">
                <div className="flex min-h-0 flex-1 flex-col md:flex-row md:items-start">
                    <div className="hidden shrink-0 md:block md:w-[4.5rem]" aria-hidden />
                    <div className="flex min-w-0 flex-1 flex-col py-4 pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] sm:px-5 sm:py-6 lg:px-8">
                        <div className="relative mx-auto w-full max-w-6xl flex-1 space-y-8 pb-[max(7rem,env(safe-area-inset-bottom,0px)+5.5rem)] md:pb-32">
                            <header className="space-y-3">
                                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sushiboss-brown">
                                    Sushiboss
                                </p>
                                <h1 className="text-[1.65rem] font-semibold leading-[1.15] tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-4xl md:text-5xl">
                                    {pp.pageTitle}
                                </h1>
                                <p className="max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash sm:text-base">
                                    {pp.pageSubtitle}
                                </p>
                                <p className="inline-flex items-center rounded-full border border-black/10 bg-zinc-100/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-sushiboss-brown dark:border-sushiboss-ash/20 dark:bg-[#0f1612] dark:text-red-200/95">
                                    {pp.heroBadge}
                                </p>
                            </header>

                            <section className="scroll-mt-[calc(var(--app-header-height)+env(safe-area-inset-top,0px)+0.5rem)] space-y-5">
                                <div className="space-y-3 border-b border-black/10 pb-3 dark:border-sushiboss-ash/10">
                                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust sm:text-xl">
                                        {t.shop.setsSection}
                                    </h2>
                                    <div className="flex flex-col gap-2 rounded-xl border border-black/10 bg-zinc-100/90 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between dark:border-sushiboss-ash/20 dark:bg-[#0f1612]">
                                        <div className="flex items-center gap-2 text-sm font-medium text-sushiboss-brown dark:text-red-200/95">
                                            <channelBanner.Icon
                                                className="h-4 w-4 shrink-0 text-sushiboss-brown dark:text-red-200/95"
                                                aria-hidden
                                            />
                                            {channelBanner.label}
                                        </div>
                                        <Link
                                            href="/shop/cart"
                                            className="text-xs font-bold uppercase tracking-[0.18em] text-sushiboss-brown underline-offset-2 hover:underline dark:text-red-200/95"
                                        >
                                            {t.shop.cartTitle}
                                        </Link>
                                    </div>
                                </div>
                                {loadError ? (
                                    <p className="text-sm text-rose-600">{loadError}</p>
                                ) : loading && products.length === 0 ? (
                                    <ShopProductCardSkeletonGrid count={2} />
                                ) : !loading && products.length === 0 ? (
                                    <p className="py-8 text-center text-sm text-zinc-500 dark:text-sushiboss-ash">
                                        {t.shop.catalogSearch.noResults}
                                    </p>
                                ) : (
                                    <motion.div
                                        className={clsx(
                                            "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
                                            loading ? "pointer-events-none" : ""
                                        )}
                                        initial={false}
                                        animate={{ opacity: loading ? 0.5 : 1 }}
                                        transition={{ duration: 0.22, ease: "easeInOut" }}
                                    >
                                        {products.map(p => {
                                            const linesByProduct = lines.filter(l => l.productId === p.id)
                                            const qty = linesByProduct.reduce((s, l) => s + l.quantity, 0)
                                            const firstLineId = linesByProduct[0]?.id
                                            const title = productDisplayName(p, locale)
                                            const displayWeightGrams = resolveProductWeightGrams(p, title)
                                            const deliveryCents = pickupPromoDeliveryUnitCents(p)
                                            const discountPct = Math.round((1 - p.priceCents / deliveryCents) * 100)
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
                                                            discountPercent={discountPct > 0 ? discountPct : null}
                                                            newProduct={p.newProduct}
                                                            discountLabel={t.shop.discountPercent.replace(
                                                                "{percent}",
                                                                String(discountPct)
                                                            )}
                                                            newLabel={t.shop.newProductBadge}
                                                        />
                                                    </div>
                                                    <div className="flex flex-1 flex-col gap-3 border-t border-black/8 p-4 sm:p-5 dark:border-sushiboss-ash/10">
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div className="min-w-0 flex-1">
                                                                <h2 className="text-base font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                                                                    <Link
                                                                        href={`/shop/product/${encodeURIComponent(p.id)}`}
                                                                        className="after:absolute after:inset-0 after:z-[1]"
                                                                    >
                                                                        {title}
                                                                    </Link>
                                                                </h2>
                                                                {displayWeightGrams != null ? (
                                                                    <p className="mt-1 text-sm font-medium tabular-nums text-sushiboss-brown dark:text-red-200/95">
                                                                        {formatShopWeightGrams(displayWeightGrams, locale)}
                                                                    </p>
                                                                ) : null}
                                                            </div>
                                                            <ShopPickupPromoProductPrice
                                                                pickupCents={p.priceCents}
                                                                deliveryCents={deliveryCents}
                                                                activeChannel={fulfillmentChannel}
                                                                pickupLabel={pp.pricePickupLabel}
                                                                deliveryLabel={pp.priceDeliveryLabel}
                                                            />
                                                        </div>
                                                        <div className="relative z-[2] mt-auto flex justify-end pt-1">
                                                            <ShopLineQtyControl
                                                                quantity={qty}
                                                                addLabel={t.shop.addToCart}
                                                                removeLabel={t.shop.cartRemoveLine}
                                                                onAdd={() => onAdd(p)}
                                                                onIncrement={() =>
                                                                    qty < 1
                                                                        ? onAdd(p)
                                                                        : firstLineId
                                                                          ? changeQty(firstLineId, 1)
                                                                          : onAdd(p)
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
                                    </motion.div>
                                )}
                            </section>

                            <footer className="rounded-2xl border border-black/10 bg-zinc-100/80 p-5 text-sm leading-relaxed text-zinc-600 dark:border-sushiboss-ash/15 dark:bg-[#0f1612]/80 dark:text-sushiboss-ash">
                                <p>{pp.footerLead}</p>
                            </footer>
                        </div>
                    </div>
                </div>
            </div>
            <ShopCartFab />
        </div>
    )
}

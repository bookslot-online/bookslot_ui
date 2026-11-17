"use client"

import Image from "next/image"
import { useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import type { ShopCityId } from "@/lib/i18n/types"
import { fetchShopCatalog, productDisplayName, formatCzkFromCents, type ShopProductApi } from "@/lib/sushiboss/shopApi"
import { planSuggestionCategories, productIdToShopCategory } from "@/lib/sushiboss/cartSuggestions"
import type { CartLine } from "@/context/CartContext"
import { useTranslation } from "@/lib/i18n/useTranslation"

const PRODUCT_IMAGE_FALLBACK: Record<string, string> = {
    drink_cocaColaZero033: "/images/products/drinks/coca-cola-zero-0_33l.png",
    drink_cocaColaZero05: "/images/products/drinks/coca-cola-zero-0_5l.png",
    drink_cocaCola033: "/images/products/drinks/coca-cola-0_33l.png",
    drink_cocaCola05: "/images/products/drinks/coca-cola-0_5l.png",
}

export function CartSuggestionsRail({
    cityId,
    lines,
    locale,
    addLabel,
    onAdd,
    title,
}: {
    cityId: ShopCityId
    lines: CartLine[]
    locale: string
    addLabel: string
    onAdd: (line: Omit<CartLine, "quantity"> & { quantity?: number }) => void
    title: string
}) {
    const t = useTranslation()
    const [products, setProducts] = useState<ShopProductApi[]>([])
    const [loading, setLoading] = useState(true)

    const plan = useMemo(() => planSuggestionCategories(lines.map(l => l.productId)), [lines])

    useEffect(() => {
        if (lines.length === 0) {
            setProducts([])
            setLoading(false)
            return
        }
        const cartIds = new Set(lines.map(l => l.productId))
        let cancelled = false
        setLoading(true)
        void (async () => {
            try {
                const buckets = await Promise.all(plan.map(c => fetchShopCatalog(cityId, c)))
                if (cancelled) return
                const merged: ShopProductApi[] = []
                for (const b of buckets) {
                    for (const p of b) {
                        if (!p.active || cartIds.has(p.id)) continue
                        merged.push(p)
                    }
                }
                merged.sort((a, b) => {
                    const ca = productIdToShopCategory(a.id)
                    const cb = productIdToShopCategory(b.id)
                    const pri = (c: string | null) =>
                        c === "drinks" ? 0 : c === "extras" ? 1 : c === "sets" || c === "rolls" ? 2 : 3
                    const d = pri(ca) - pri(cb)
                    if (d !== 0) return d
                    return (a.sortOrder ?? 0) - (b.sortOrder ?? 0)
                })
                const seen = new Set<string>()
                const uniq: ShopProductApi[] = []
                for (const p of merged) {
                    if (seen.has(p.id)) continue
                    seen.add(p.id)
                    uniq.push(p)
                    if (uniq.length >= 14) break
                }
                setProducts(uniq)
            } catch {
                if (!cancelled) setProducts([])
            } finally {
                if (!cancelled) setLoading(false)
            }
        })()
        return () => {
            cancelled = true
        }
    }, [cityId, plan, lines])

    const [el, setEl] = useState<HTMLDivElement | null>(null)

    if (lines.length === 0) return null
    if (loading && products.length === 0) {
        return (
            <div className="mt-8">
                <p className="mb-3 min-w-0 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-sushiboss-ash/80">
                    {title}
                </p>
                <div className="h-40 animate-pulse rounded-2xl bg-zinc-200/60 dark:bg-white/5 sm:h-36" />
            </div>
        )
    }
    if (products.length === 0) return null

    const shift = (dir: -1 | 1) => {
        if (!el) return
        const w = el.clientWidth * 0.72
        el.scrollBy({ left: dir * w, behavior: "smooth" })
    }

    return (
        <div className="mt-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-2">
                <p className="min-w-0 flex-1 text-xs font-medium uppercase leading-snug tracking-wide text-zinc-500 dark:text-sushiboss-ash/80">
                    {title}
                </p>
                <div className="flex shrink-0 gap-1">
                    <button
                        type="button"
                        onClick={() => shift(-1)}
                        className="touch-manipulation grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/80 text-zinc-700 dark:border-sushiboss-ash/25 dark:bg-black/40 dark:text-sushiboss-dust sm:h-8 sm:w-8"
                        aria-label={t.common.back}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => shift(1)}
                        className="touch-manipulation grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/80 text-zinc-700 dark:border-sushiboss-ash/25 dark:bg-black/40 dark:text-sushiboss-dust sm:h-8 sm:w-8"
                        aria-label={t.common.next}
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
            <div
                ref={setEl}
                className="custom-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto overflow-y-hidden pb-2 pt-1"
            >
                {products.map(p => {
                    const name = productDisplayName(p, locale)
                    const imageSrc = PRODUCT_IMAGE_FALLBACK[p.id] || p.imagePath
                    return (
                        <div
                            key={p.id}
                            className="w-[min(10.5rem,calc(100vw-2.75rem))] shrink-0 snap-start rounded-2xl border border-black/10 bg-zinc-100/90 dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:w-[10.5rem]"
                        >
                            <div className="relative aspect-square w-full overflow-hidden rounded-t-2xl bg-zinc-200 dark:bg-black/40">
                                <Image
                                    src={imageSrc}
                                    alt=""
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 640px) 72vw, 168px"
                                />
                            </div>
                            <div className="space-y-2 p-2.5 sm:p-2.5">
                                <p className="line-clamp-2 min-h-[2.5rem] text-xs font-medium leading-snug text-zinc-900 dark:text-sushiboss-dust">
                                    {name}
                                </p>
                                <p className="text-xs tabular-nums text-sushiboss-brown dark:text-red-200/90">
                                    {formatCzkFromCents(p.priceCents)}
                                </p>
                                <button
                                    type="button"
                                    onClick={() =>
                                        onAdd({
                                            productId: p.id,
                                            unitPriceCents: p.priceCents,
                                            nameSnapshot: name,
                                            imagePath: imageSrc,
                                            quantity: 1,
                                        })
                                    }
                                    className="btn-primary flex min-h-10 w-full touch-manipulation items-center justify-center rounded-xl px-2 text-xs font-semibold sm:min-h-9"
                                >
                                    {addLabel}
                                </button>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

"use client"

import { useMemo } from "react"
import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import Image from "next/image"
import { X } from "lucide-react"
import type { ShopProductApi } from "@/lib/sushiboss/shopApi"
import { formatCzkFromCents, productDisplayName } from "@/lib/sushiboss/shopApi"
import { formatShopWeightGrams, resolveProductWeightGrams } from "@/lib/sushiboss/shopWeight"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { ShopLineQtyControl } from "@/components/sushiboss/ShopLineQtyControl"
import { ProductImageBadges } from "@/components/sushiboss/ProductImageBadges"
import { SetProductContent } from "@/components/sushiboss/SetProductContent"
import { ProductDescriptionCopy } from "@/components/sushiboss/ProductDescriptionCopy"
import { resolveProductContent } from "@/lib/sushiboss/productSetContent"
import { pickLocalized } from "@/lib/sushiboss/catalogLocale"

export function ProductDetailDialog({
    product,
    locale,
    open,
    onClose,
    quantityInCart,
    onAdd,
    onIncrement,
    onDecrement,
    removeLabel,
    onRemoveFromCart,
}: {
    product: ShopProductApi | null
    locale: string
    open: boolean
    onClose: () => void
    quantityInCart: number
    onAdd: () => void
    onIncrement: () => void
    onDecrement: () => void
    removeLabel: string
    onRemoveFromCart: () => void
}) {
    const t = useTranslation()
    const title = product ? productDisplayName(product, locale) : ""
    const displayWeightGrams = product ? resolveProductWeightGrams(product, title) : null
    const desc = product ? pickLocalized(product.descriptions, locale) || "" : ""
    const productContent = useMemo(
        () => (product ? resolveProductContent(product) : null),
        [product]
    )
    const ing = product ? pickLocalized(product.ingredients, locale) || "" : ""

    if (!product) return null

    const hasDiscount =
        product.compareAtCents != null && product.compareAtCents > product.priceCents
    const discountPct = hasDiscount
        ? Math.round((1 - product.priceCents / product.compareAtCents!) * 100)
        : null

    return (
        <Dialog open={open} onClose={onClose} className="relative z-[150]">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" aria-hidden />
            <div className="fixed inset-0 flex items-end justify-center p-0 sm:items-center sm:p-4">
                <DialogPanel className="flex max-h-[min(92dvh,calc(100dvh-env(safe-area-inset-top,0px)-env(safe-area-inset-bottom,0px)))] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-black/10 bg-zinc-100 pb-[env(safe-area-inset-bottom,0px)] shadow-2xl dark:border-sushiboss-ash/20 dark:bg-[#0f1612] sm:rounded-3xl sm:pb-0">
                    <div className="relative aspect-[4/3] w-full shrink-0 bg-zinc-200 dark:bg-black/40">
                        <Image
                            src={product.imagePath}
                            alt={title}
                            fill
                            className="object-cover"
                            sizes="(max-width: 640px) 100vw, 32rem"
                        />
                        <ProductImageBadges
                            layout="dialog"
                            discountPercent={hasDiscount ? discountPct : null}
                            newProduct={product.newProduct}
                            discountLabel={t.shop.discountPercent.replace("{percent}", String(discountPct ?? ""))}
                            newLabel={t.shop.newProductBadge}
                        />
                        <button
                            type="button"
                            onClick={onClose}
                            className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-black/10 bg-white/90 text-zinc-800 shadow dark:border-white/10 dark:bg-black/60 dark:text-sushiboss-dust"
                            aria-label={t.common.close}
                        >
                            <X size={18} />
                        </button>
                    </div>
                    <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                                <DialogTitle className="text-lg font-semibold text-zinc-900 dark:text-sushiboss-dust">
                                    {title}
                                </DialogTitle>
                                {displayWeightGrams != null ? (
                                    <p className="mt-1 text-sm tabular-nums text-sushiboss-brown dark:text-red-200/90">
                                        {formatShopWeightGrams(displayWeightGrams, locale)}
                                    </p>
                                ) : null}
                            </div>
                            <div className="shrink-0 text-right">
                                {hasDiscount && product.compareAtCents != null ? (
                                    <p className="text-base font-semibold tabular-nums text-zinc-500 line-through decoration-2 decoration-rose-500/70 dark:text-zinc-500 dark:decoration-rose-400/75">
                                        {formatCzkFromCents(product.compareAtCents)}
                                    </p>
                                ) : null}
                                <p className="mt-0.5 text-2xl font-bold tabular-nums tracking-tight text-zinc-900 dark:text-sushiboss-dust">
                                    {formatCzkFromCents(product.priceCents)}
                                </p>
                                {hasDiscount ? (
                                    <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-red-600 dark:text-red-400/95">
                                        {t.shop.promoPriceLabel}
                                    </span>
                                ) : null}
                            </div>
                        </div>
                        {productContent ? (
                            <SetProductContent
                                content={productContent}
                                compositionTitle={t.shop.ingredientsTitle}
                                setIncludedLabels={t.shop.setIncluded}
                                locale={locale}
                            />
                        ) : desc ? (
                            <ProductDescriptionCopy
                                text={desc}
                                locale={locale}
                                setIncludedLabels={t.shop.setIncluded}
                                unboxed
                            />
                        ) : null}
                        {ing ? (
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-sushiboss-ash/80">
                                    {t.shop.ingredientsTitle}
                                </p>
                                <p className="mt-1 text-sm text-zinc-700 dark:text-sushiboss-dust/90">{ing}</p>
                            </div>
                        ) : null}
                        <div className="mt-auto flex justify-end border-t border-black/10 pt-4 dark:border-sushiboss-ash/15">
                            <ShopLineQtyControl
                                quantity={quantityInCart}
                                addLabel={t.shop.addToCart}
                                removeLabel={removeLabel}
                                onAdd={() => {
                                    onAdd()
                                    onClose()
                                }}
                                onIncrement={onIncrement}
                                onDecrement={onDecrement}
                                onRemove={onRemoveFromCart}
                            />
                        </div>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    )
}

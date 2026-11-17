"use client"

import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { Suspense, useEffect, useState, type ReactNode } from "react"
import { Sparkles } from "lucide-react"
import { useCart } from "@/context/CartContext"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { useClientMounted } from "@/lib/useClientMounted"
import { clearPendingCardCheckout } from "@/lib/sushiboss/pendingCardCheckout"
import { writeStoredCartPromo } from "@/lib/sushiboss/cartPromoStorage"
import { writeStoredCartDelivery } from "@/lib/sushiboss/cartDeliveryStorage"
import { writeStoredCartFulfillment } from "@/lib/sushiboss/cartFulfillmentStorage"
import { CategoryRail, type CategoryId } from "@/components/sushiboss/CategoryRail"

function OrderCompleteFallback() {
    const t = useTranslation()
    return (
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-zinc-500 dark:text-sushiboss-ash">
            {t.common.loading}
        </div>
    )
}

function OrderCompleteCardShell({ children }: { children: ReactNode }) {
    return (
        <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 py-12 sm:py-16">
            <div
                className="relative w-full overflow-hidden rounded-3xl border border-black/10 bg-gradient-to-b from-zinc-100/95 via-zinc-100/80 to-zinc-200/60 p-8 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.35)] dark:border-white/10 dark:from-[#1a1416] dark:via-[#14100f] dark:to-[#0c0a0a] dark:shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85)] sm:p-10"
                suppressHydrationWarning
            >
                <div
                    className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-sushiboss-chestnut/25 blur-3xl dark:bg-sushiboss-brown/30"
                    aria-hidden
                />
                <div
                    className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-sushiboss-brown/15 blur-3xl dark:bg-sushiboss-chestnut/25"
                    aria-hidden
                />
                {children}
            </div>
        </div>
    )
}

function OrderCompleteInner() {
    const mounted = useClientMounted()
    const t = useTranslation()
    const sp = useSearchParams()
    const sessionId = sp.get("session_id")
    const payOnPickup = sp.get("pay") === "pickup" && !sessionId
    const payOnDelivery = sp.get("pay") === "delivery" && !sessionId
    const { clear } = useCart()

    useEffect(() => {
        if (sessionId) {
            clear()
            clearPendingCardCheckout()
            writeStoredCartPromo(null)
            writeStoredCartDelivery(null)
            writeStoredCartFulfillment(null)
        }
    }, [clear, sessionId])

    if (!mounted) {
        return (
            <OrderCompleteCardShell>
                <p className="relative text-sm text-zinc-500 dark:text-sushiboss-ash">{t.common.loading}</p>
            </OrderCompleteCardShell>
        )
    }

    const subtitle = payOnPickup
        ? t.shop.orderCompleteSubtitleCollectOnPickup
        : payOnDelivery
          ? t.shop.orderCompleteSubtitleCollectOnDelivery
          : t.shop.orderCompleteSubtitle

    return (
        <OrderCompleteCardShell>
            <div className="relative inline-flex items-center gap-1.5 rounded-full border border-sushiboss-chestnut/45 bg-sushiboss-brown/14 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-sushiboss-chestnut dark:border-red-300/40 dark:bg-sushiboss-chestnut/28 dark:text-red-100">
                <Sparkles className="h-3.5 w-3.5 text-sushiboss-chestnut dark:text-red-100" aria-hidden />
                Sushiboss
            </div>
            <h1 className="relative mt-4 text-2xl font-semibold tracking-tight text-zinc-900 dark:text-sushiboss-dust sm:text-3xl">
                {t.shop.orderCompleteTitle}
            </h1>
            <p className="relative mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash">
                {subtitle}
            </p>
            <div className="relative mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4">
                <Link
                    href="/shop/sets"
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-sushiboss-chestnut/50 bg-gradient-to-r from-sushiboss-brown via-sushiboss-chestnut to-sushiboss-brown px-6 text-sm font-semibold text-white shadow-[0_12px_40px_-12px_rgba(120,40,40,0.65)] transition hover:brightness-110 active:scale-[0.98] dark:border-sushiboss-chestnut/40 dark:from-sushiboss-brown dark:via-sushiboss-chestnut dark:to-sushiboss-brown dark:text-sushiboss-dust dark:shadow-[0_16px_48px_-16px_rgba(0,0,0,0.9)] sm:w-auto"
                >
                    {t.shop.orderCompleteBackToShop}
                </Link>
                <Link
                    href="/protected/account/orders"
                    className="inline-flex min-h-12 w-full items-center justify-center rounded-2xl border border-black/15 bg-white/60 px-6 text-sm font-semibold text-zinc-800 transition hover:bg-white/90 dark:border-sushiboss-ash/25 dark:bg-white/5 dark:text-sushiboss-dust dark:hover:bg-white/10 sm:w-auto"
                >
                    {t.shop.orderCompleteMyOrders}
                </Link>
            </div>
        </OrderCompleteCardShell>
    )
}

export default function OrderCompletePage() {
    return (
        <Suspense fallback={<OrderCompleteFallback />}>
            <OrderCompleteLayout />
        </Suspense>
    )
}

function OrderCompleteLayout() {
    const t = useTranslation()
    const [railCategory, setRailCategory] = useState<CategoryId>("sets")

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
                        <OrderCompleteInner />
                    </div>
                </div>
            </div>
        </div>
    )
}

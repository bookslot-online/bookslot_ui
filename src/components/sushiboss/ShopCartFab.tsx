"use client"

import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useCart } from "@/context/CartContext"
import { useTranslation } from "@/lib/i18n/useTranslation"

export function ShopCartFab() {
    const t = useTranslation()
    const { totalQuantity } = useCart()

    return (
        <motion.div
            className="fixed z-40 motion-reduce:transition-none"
            style={{
                bottom: "max(1.25rem, calc(env(safe-area-inset-bottom, 0px) + 0.75rem))",
                right: "max(1.25rem, env(safe-area-inset-right, 0px))",
            }}
            whileTap={{ scale: 0.92 }}
        >
            <Link
                href="/shop/cart"
                className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-sushiboss-brown/35 bg-sushiboss-brown text-white shadow-lg shadow-black/40 transition hover:bg-sushiboss-chestnut dark:text-sushiboss-dust"
                aria-label={t.shop.cartAria}
            >
                <ShoppingBag
                    size={24}
                    strokeWidth={1.5}
                    className="pointer-events-none shrink-0"
                    aria-hidden
                />
                <AnimatePresence>
                    {totalQuantity > 0 ? (
                        <motion.span
                            key="badge"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[10px] font-bold leading-none tabular-nums text-sushiboss-brown shadow"
                        >
                            {totalQuantity > 99 ? "99+" : totalQuantity}
                        </motion.span>
                    ) : null}
                </AnimatePresence>
            </Link>
        </motion.div>
    )
}

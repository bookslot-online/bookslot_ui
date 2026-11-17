"use client"

import Link from "next/link"
import { usePathname, useSelectedLayoutSegment } from "next/navigation"
import clsx from "clsx"
import { ReactNode, useEffect, useMemo, useState } from "react"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { decodeJwtRoles, hasAnyRole } from "@/lib/auth/jwtRoles"
import { CategoryRail, shopCategoryFromPathname, type CategoryId } from "@/components/sushiboss/CategoryRail"

export function AccountLayoutClient({ children }: { children: ReactNode }) {
    const t = useTranslation()
    const segment = useSelectedLayoutSegment() // null | "orders" | "security" | ...
    const pathname = usePathname() ?? ""
    const [roles, setRoles] = useState<string[]>([])
    const [railCategory, setRailCategory] = useState<CategoryId>("sets")

    useEffect(() => {
        const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null
        setRoles(decodeJwtRoles(token))
    }, [])

    const pathCategory = useMemo(() => shopCategoryFromPathname(pathname), [pathname])
    useEffect(() => {
        if (pathCategory) setRailCategory(pathCategory)
    }, [pathCategory])

    const isCourier = useMemo(() => roles.includes("COURIER"), [roles])
    const isAdmin = useMemo(() => hasAnyRole(roles, ["ADMIN", "SUPERADMIN"]), [roles])

    const tabs = [
        { href: "/shop/cart", label: t.profile.cart, seg: "cart" },
        { href: "/protected/account", label: t.profile.account, seg: null },
        { href: "/protected/account/orders", label: t.profile.myOrders, seg: "orders" },
        { href: "/protected/account/security", label: t.profile.security, seg: "security" },
        ...(!isAdmin
            ? [{ href: "/protected/account/complaints", label: t.profile.feedbackMyReports, seg: "complaints" }]
            : []),
        { href: "/protected/account/security/feedback", label: t.profile.securitySubNavFeedback, seg: "feedback" },
        ...(isCourier ? [{ href: "/protected/courier", label: t.profile.courierPanel, seg: "courier" }] : []),
    ]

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
                    <section className="mx-auto flex min-h-0 w-full min-w-0 max-w-5xl flex-1 flex-col space-y-4 pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[max(1rem,env(safe-area-inset-bottom,0px)+0.5rem)] pt-5 max-md:overflow-visible sm:mt-6 sm:pb-8 sm:pl-[max(1.25rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.25rem,env(safe-area-inset-right,0px))] md:mt-8 md:max-w-6xl md:pb-6 md:pl-[max(1.5rem,env(safe-area-inset-left,0px))] md:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
            {/* Заголовок + вкладки */}
            <div className="glass no-glass-hover p-4 sm:p-6 flex-shrink-0" suppressHydrationWarning>
                <div className="flex items-end justify-between gap-3" suppressHydrationWarning>
                    <div suppressHydrationWarning>
                        <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100" suppressHydrationWarning>{t.profile.profileTitle}</h1>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400" suppressHydrationWarning>{t.profile.profileDescription}</p>
                    </div>
                </div>

                {/* Tabs */}
                <nav className="mt-4 -mb-2 flex gap-1 overflow-x-auto pb-0.5 [-webkit-overflow-scrolling:touch]">
                    {tabs.map(tab => {
                        const active =
                            tab.href === "/protected/courier"
                                ? Boolean(pathname?.startsWith("/protected/courier"))
                                : tab.href === "/shop/cart"
                                  ? Boolean(pathname?.startsWith("/shop/cart"))
                                  : tab.href === "/protected/account/complaints"
                                    ? Boolean(pathname?.startsWith("/protected/account/complaints"))
                                    : tab.href === "/protected/account/security/feedback"
                                      ? Boolean(pathname?.startsWith("/protected/account/security/feedback"))
                                      : tab.href === "/protected/account/security"
                                        ? pathname === "/protected/account/security"
                                        : (segment ?? null) === tab.seg
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                className={clsx(
                                    "shrink-0 px-3 py-2 rounded-xl text-sm transition border",
                                    active
                                        ? "bg-white/80 dark:bg-white/10 backdrop-blur border-black/10 dark:border-white/10 shadow-sm text-zinc-900 dark:text-zinc-100"
                                        : "border-transparent hover:bg-black/5 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300"
                                )}
                                suppressHydrationWarning
                            >
                                {tab.label}
                            </Link>
                        )
                    })}
                </nav>
            </div>

            {/* Контент вкладок */}
            <div className="flex-1 min-h-0 overflow-visible rounded-2xl !shadow-none">
                <div className="!shadow-none">
                    {children}
                </div>
            </div>
                    </section>
                </div>
            </div>
        </div>
    )
}


"use client"

import { usePathname } from "next/navigation"
import clsx from "clsx"
import { ShopFooter } from "@/components/sushiboss/ShopFooter"
import { useClientMounted } from "@/lib/useClientMounted"
import { INFO_PAGE_ROUTES } from "@/lib/sushiboss/infoPageRoutes"

/** Auth flows use a focused layout without site chrome. */
const AUTH_PATH_PREFIX = "/auth/"

/** Desktop CategoryRail width — footer aligns with the main content column. */
const CATEGORY_RAIL_OFFSET_PREFIXES = ["/shop", "/protected/account", ...INFO_PAGE_ROUTES] as const

function shouldShowFooter(pathname: string): boolean {
    return !pathname.startsWith(AUTH_PATH_PREFIX)
}

function footerNeedsCategoryRailOffset(pathname: string): boolean {
    if (pathname === "/") return true
    return CATEGORY_RAIL_OFFSET_PREFIXES.some(prefix => pathname.startsWith(prefix))
}

export function ConditionalShopFooter() {
    const pathname = usePathname() ?? ""
    const mounted = useClientMounted()

    if (!shouldShowFooter(pathname)) {
        return null
    }

    return (
        <div
            className={clsx(
                "mt-12 w-full shrink-0 sm:mt-14 md:mt-16",
                footerNeedsCategoryRailOffset(pathname) && "md:pl-[4.5rem]"
            )}
        >
            {mounted ? <ShopFooter /> : <div className="min-h-48" aria-hidden />}
        </div>
    )
}

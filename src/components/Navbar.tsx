"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import clsx from "clsx"
import ProfileMenu from "@/components/ProfileMenu"
import { ShopCategoryMobileDrawerTrigger } from "@/components/sushiboss/ShopCategoryMobileDrawer"
import { SUSHIBOSS_HEADER_LOGO_CLASS, SushibossBrandLogo } from "@/components/sushiboss/SushibossBrandLogo"
import { INFO_PAGE_ROUTES } from "@/lib/sushiboss/infoPageRoutes"

/** Protected areas that use the same bar as shop/home: drawer + centered logo + profile. */
const SHOP_STYLE_PROTECTED_PREFIXES = [
    "/protected/account",
    "/protected/courier",
    "/protected/venue",
    "/protected/analytics",
    "/protected/admin",
    "/protected/superadmin",
] as const

/** Public static pages linked from shop footer that should keep mobile drawer trigger. */
const SHOP_STYLE_STATIC_PREFIXES = INFO_PAGE_ROUTES

export const Navbar = () => {
    const pathname = usePathname() ?? ""
    const isShopStyleProtected = SHOP_STYLE_PROTECTED_PREFIXES.some(p => pathname.startsWith(p))
    const isShopStyleStatic = SHOP_STYLE_STATIC_PREFIXES.some(p => pathname.startsWith(p))
    const centerBrand = !pathname.startsWith("/protected") || isShopStyleProtected
    const shopMobileChrome =
        pathname === "/" || pathname.startsWith("/shop") || isShopStyleProtected || isShopStyleStatic

    return (
        <header
            className="fixed left-0 right-0 top-0 z-50 pt-[env(safe-area-inset-top,0px)] backdrop-blur-xl"
            style={{
                backgroundColor: "var(--header-surface)",
                borderBottom: "1px solid color-mix(in srgb, var(--header-border) 35%, transparent)",
                boxShadow: "0 12px 28px -18px color-mix(in srgb, var(--header-border) 80%, transparent)",
            }}
            suppressHydrationWarning
        >
            <div
                className={clsx(
                    "mx-auto max-w-[1920px] pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] sm:pl-5 sm:pr-5",
                    centerBrand && shopMobileChrome && "relative flex h-[var(--app-header-height)] items-center justify-between md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-3",
                    centerBrand && !shopMobileChrome && "grid h-[var(--app-header-height)] grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3",
                    !centerBrand && "flex h-[var(--app-header-height)] items-center justify-between gap-2 sm:gap-3"
                )}
                suppressHydrationWarning
            >
                {centerBrand && shopMobileChrome ? (
                    <div className="z-10 shrink-0 md:hidden">
                        <ShopCategoryMobileDrawerTrigger />
                    </div>
                ) : null}

                {centerBrand && !shopMobileChrome ? <div aria-hidden className="hidden md:block" /> : null}

                <Link
                    href="/"
                    className={clsx(
                        "flex h-full max-h-full min-w-0 shrink items-center overflow-hidden rounded-xl px-1 py-0 transition hover:bg-black/[0.03] dark:hover:bg-white/[0.03]",
                        centerBrand &&
                            shopMobileChrome &&
                            "absolute left-1/2 top-1/2 z-[1] -translate-x-1/2 -translate-y-1/2 md:static md:col-start-2 md:translate-x-0 md:translate-y-0 md:justify-self-center",
                        centerBrand && !shopMobileChrome && "col-start-2 col-end-3 justify-self-center"
                    )}
                    suppressHydrationWarning
                >
                    <SushibossBrandLogo priority className={SUSHIBOSS_HEADER_LOGO_CLASS} />
                </Link>

                <div
                    className={clsx(
                        "z-10 flex shrink-0 items-center gap-1.5 sm:gap-2",
                        centerBrand && shopMobileChrome && "md:col-start-3 md:justify-self-end",
                        centerBrand && !shopMobileChrome && "col-start-3 col-end-4 justify-self-end"
                    )}
                >
                    <ProfileMenu />
                </div>
            </div>
        </header>
    )
}

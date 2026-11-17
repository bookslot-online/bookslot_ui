"use client"

import type { ComponentType } from "react"
import { useContext, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import clsx from "clsx"
import { Languages, MapPin, Monitor, Moon, Phone, Sun, SunMoon } from "lucide-react"
import { useTheme } from "next-themes"
import {
    type Locale,
    type ShopCategoryTranslations,
} from "@/lib/i18n/types"
import { I18nContext, useTranslation } from "@/lib/i18n/useTranslation"
import { CityPickerModal } from "@/components/sushiboss/CityPickerModal"
import { LanguagePickerModal } from "@/components/sushiboss/LanguagePickerModal"
import { ThemePickerModal, type AppThemeId } from "@/components/sushiboss/ThemePickerModal"
import { useShopCity } from "@/lib/sushiboss/useShopCity"
import { shopBranchDisplayLabel } from "@/lib/sushiboss/shopBranches"
import { getLocale, setLocale as setAppLocale } from "@/lib/i18n"
import { canApplyUserLocaleChange, persistUserLocale } from "@/lib/userLocalePersistence"
import { SHOP_LANGUAGE_OPTIONS, getOrderedLanguageOptions } from "@/lib/i18n/headerLocales"
import {
    IconSets,
    IconFishDog,
    IconRolls,
    IconRolls99,
    IconPickupPromo,
    IconSushi,
    IconBurger,
    IconDrink,
} from "@/components/sushiboss/icons/ShopCategoryIcons"
import type { ShopCityId } from "@/lib/i18n/types"

export type CategoryId =
    | "pickupPromo"
    | "sets"
    | "fishDogs"
    | "rolls99"
    | "rolls"
    | "sushi"
    | "burgers"
    | "drinks"
    | "extras"

export type ShopCategoryNavItem = {
    id: CategoryId
    Icon: ComponentType<{ className?: string }>
    /** Hidden unless the selected branch city is listed (e.g. Prague-only promos). */
    cityIds?: ShopCityId[]
}

export const SHOP_CATEGORY_NAV_ITEMS: ShopCategoryNavItem[] = [
    { id: "pickupPromo", Icon: IconPickupPromo, cityIds: ["cz_praha"] },
    { id: "rolls99", Icon: IconRolls99, cityIds: ["cz_praha"] },
    { id: "sets", Icon: IconSets },
    { id: "fishDogs", Icon: IconFishDog },
    { id: "rolls", Icon: IconRolls },
    { id: "sushi", Icon: IconSushi },
    { id: "burgers", Icon: IconBurger },
    { id: "drinks", Icon: IconDrink },
]

export function shopCategoryNavItemsForCity(cityId: ShopCityId): ShopCategoryNavItem[] {
    return SHOP_CATEGORY_NAV_ITEMS.filter(
        item => !item.cityIds || item.cityIds.includes(cityId)
    )
}

/** Active shop category when URL is `/shop/{id}` (e.g. sync rail highlight off the shop). */
export function shopCategoryFromPathname(pathname: string | null | undefined): CategoryId | null {
    if (!pathname) return null
    const m = pathname.match(/^\/shop\/([^/]+)/)
    if (!m?.[1]) return null
    const id = m[1] as CategoryId
    return SHOP_CATEGORY_NAV_ITEMS.some(x => x.id === id) ? id : null
}

const RAIL_ICON_PX = 32

/** Icon column stays fixed while the rail width animates; labels fade in after expand. */
const RAIL_ICON_SLOT =
    "flex h-8 w-8 shrink-0 grow-0 basis-8 items-center justify-center"

const RAIL_LABEL_FADE =
    "pointer-events-none min-w-0 flex-1 basis-0 overflow-hidden opacity-0 transition-opacity duration-150 ease-out md:group-hover/rail:opacity-100 md:group-hover/rail:duration-200 md:group-hover/rail:delay-[260ms]"

const RAIL_ROW =
    "flex h-12 w-full min-h-12 items-center gap-2 overflow-hidden rounded-xl py-0 pl-2 pr-1.5 text-left transition-colors duration-200"

export function RailCategoryIcon({
    Icon,
    size,
}: {
    Icon: ComponentType<{ className?: string }>
    size: number
}) {
    const iconCls = size >= 30 ? "h-8 w-8" : "h-[26px] w-[26px]"
    return <Icon className={clsx("block shrink-0 text-current", iconCls)} />
}

export type CategoryRailMode = "mobile" | "desktop"

interface CategoryRailProps {
    mode: CategoryRailMode
    categories: ShopCategoryTranslations
    active: CategoryId
    onChange: (id: CategoryId) => void
    /** When set, categories navigate with Next.js Link (e.g. to `/shop/{id}`). */
    linkHrefFor?: (id: CategoryId) => string
}

export function CategoryRail({ mode, categories, active, onChange, linkHrefFor }: CategoryRailProps) {
    const { initialLocale } = useContext(I18nContext)
    const pathname = usePathname() || ""
    const t = useTranslation()
    const { branch, cityId, setBranchId } = useShopCity()
    const branchLabel = shopBranchDisplayLabel(branch)
    const navItems = useMemo(() => shopCategoryNavItemsForCity(cityId), [cityId])
    const label = (id: CategoryId) => categories[id]

    const categoryLabelDesktop = (id: CategoryId) =>
        clsx(
            RAIL_LABEL_FADE,
            "text-sm leading-snug text-zinc-800 dark:text-sushiboss-dust",
            id === "pickupPromo" || id === "rolls99"
                ? "whitespace-nowrap md:group-hover/rail:whitespace-normal"
                : "truncate whitespace-nowrap"
        )
    const railLocationLabel = clsx(RAIL_LABEL_FADE, "text-left")

    const [cityOpen, setCityOpen] = useState(false)
    const [languageOpen, setLanguageOpen] = useState(false)
    const [themeOpen, setThemeOpen] = useState(false)
    const { theme, setTheme } = useTheme()
    const [themeMounted, setThemeMounted] = useState(false)
    const [locale, setCurrentLocale] = useState<Locale>(initialLocale ?? "en")

    useEffect(() => {
        const syncLocale = (e?: Event) => {
            const detail = e ? (e as CustomEvent).detail : undefined
            const newLocale = (detail?.locale as Locale | undefined) ?? getLocale()
            setCurrentLocale(newLocale)
        }
        syncLocale()
        window.addEventListener("locale:changed", syncLocale)
        return () => window.removeEventListener("locale:changed", syncLocale)
    }, [])
    const currentLanguage = SHOP_LANGUAGE_OPTIONS.find((opt) => opt.id === locale) ?? SHOP_LANGUAGE_OPTIONS[0]
    const currentThemeId: AppThemeId = themeMounted ? ((theme as AppThemeId | undefined) ?? "system") : "system"
    const themeOptions = useMemo(
        () => [
            { id: "system" as const, label: t.profile.system, icon: Monitor },
            { id: "dark" as const, label: t.profile.dark, icon: Moon },
            { id: "light" as const, label: t.profile.light, icon: Sun },
        ],
        [t]
    )
    const currentTheme = themeOptions.find(opt => opt.id === currentThemeId) ?? themeOptions[0]

    useEffect(() => {
        setThemeMounted(true)
    }, [])

    const isCategoryActive = (id: CategoryId) => {
        if (linkHrefFor) {
            const href = linkHrefFor(id)
            return pathname === href || (!pathname.startsWith("/shop") && active === id)
        }
        return active === id
    }

    return (
        <>
            {mode === "desktop" ? (
            <>
            <nav
                suppressHydrationWarning
                className={clsx(
                    "category-rail-desktop no-scrollbar group/rail hidden max-h-none w-[4.5rem] flex-col overflow-hidden border-r motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.32,0.72,0,1)] md:fixed md:bottom-0 md:left-0 md:top-[calc(var(--app-header-height)+env(safe-area-inset-top,0px))] md:z-30 md:flex",
                    "border-black/10 bg-white hover:w-[15.75rem] motion-reduce:hover:w-[4.5rem] dark:border-sushiboss-ash/10 dark:bg-sushiboss-onyx"
                )}
                style={{
                    height: "calc(100dvh - var(--app-header-height) - env(safe-area-inset-top, 0px))",
                }}
                aria-label={t.home.features}
            >
                <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-x-hidden overflow-y-auto px-3 py-4">
                    {navItems.map(({ id, Icon }) => {
                        const isActive = isCategoryActive(id)
                        const href = linkHrefFor?.(id)
                        const cls = clsx(
                            RAIL_ROW,
                            "shrink-0 border",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sushiboss-brown/40 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
                            isActive
                                ? "border-sushiboss-brown/50 bg-sushiboss-brown/12 text-sushiboss-brown shadow-[0_0_24px_rgba(162,44,41,0.12)] dark:text-sushiboss-dust"
                                : "border-transparent text-zinc-500 hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                        )
                        const inner = (
                            <>
                                <span className={RAIL_ICON_SLOT}>
                                    <RailCategoryIcon Icon={Icon} size={RAIL_ICON_PX} />
                                </span>
                                <span className={categoryLabelDesktop(id)}>{label(id)}</span>
                            </>
                        )
                        if (href) {
                            return (
                                <Link
                                    key={id}
                                    href={href}
                                    title={label(id)}
                                    onClick={() => onChange(id)}
                                    className={cls}
                                    suppressHydrationWarning
                                >
                                    {inner}
                                </Link>
                            )
                        }
                        return (
                            <button
                                key={id}
                                type="button"
                                onClick={() => onChange(id)}
                                title={label(id)}
                                className={cls}
                            >
                                {inner}
                            </button>
                        )
                    })}
                </div>

                <div className="shrink-0 border-t border-black/10 px-3 pb-3 pt-2 dark:border-sushiboss-ash/10">
                    <div className="flex flex-col gap-1">
                        <button
                            type="button"
                            onClick={() => setThemeOpen(true)}
                            title={t.profile.theme}
                            className={clsx(
                                RAIL_ROW,
                                "border border-transparent text-zinc-500",
                                "hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                            )}
                            aria-label={`${t.profile.theme}: ${currentTheme.label}`}
                        >
                            <span className={RAIL_ICON_SLOT}>
                                <SunMoon
                                    className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                    aria-hidden
                                />
                            </span>
                            <span className={railLocationLabel}>
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                    {t.profile.theme}
                                </span>
                                <span className="block truncate text-xs font-medium leading-snug text-zinc-800 dark:text-sushiboss-dust">
                                    {currentTheme.label}
                                </span>
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setLanguageOpen(true)}
                            title={t.auth.language}
                            className={clsx(
                                RAIL_ROW,
                                "border border-transparent text-zinc-500",
                                "hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                            )}
                            aria-label={`${t.auth.language}: ${currentLanguage.shortLabel}`}
                        >
                            <span className={RAIL_ICON_SLOT}>
                                <Languages
                                    className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                    aria-hidden
                                />
                            </span>
                            <span className={railLocationLabel}>
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                    {t.auth.language}
                                </span>
                                <span className="block truncate text-xs font-medium leading-snug text-zinc-800 dark:text-sushiboss-dust">
                                    {currentLanguage.label}
                                </span>
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setCityOpen(true)}
                            title={`${t.shop.selectCity}: ${branchLabel}`}
                            className={clsx(
                                RAIL_ROW,
                                "border border-transparent text-zinc-500",
                                "hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                            )}
                        >
                            <span className={RAIL_ICON_SLOT}>
                                <MapPin
                                    className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                    aria-hidden
                                />
                            </span>
                            <span className={railLocationLabel}>
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                    {t.shop.location}
                                </span>
                                <span className="block truncate text-xs font-medium leading-snug text-zinc-800 dark:text-sushiboss-dust">
                                    {branchLabel}
                                </span>
                            </span>
                        </button>

                        <a
                            href={`tel:${branch.phoneE164}`}
                            title={branch.phoneDisplay}
                            suppressHydrationWarning
                            className={clsx(
                                RAIL_ROW,
                                "border border-transparent text-zinc-500",
                                "hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                            )}
                        >
                            <span className={RAIL_ICON_SLOT}>
                                <Phone
                                    className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                    aria-hidden
                                />
                            </span>
                            <span className={railLocationLabel}>
                                <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                    {t.auth.phone}
                                </span>
                                <span className="block truncate text-xs font-medium leading-snug text-zinc-800 dark:text-sushiboss-dust">
                                    {branch.phoneDisplay}
                                </span>
                            </span>
                        </a>
                    </div>
                </div>
            </nav>
                <CityPickerModal
                    open={cityOpen}
                    onClose={() => setCityOpen(false)}
                    shop={t.shop}
                    selectedBranchId={branch.id}
                    onSelectBranch={setBranchId}
                />
                <ThemePickerModal
                    open={themeOpen}
                    onClose={() => setThemeOpen(false)}
                    selectedTheme={currentThemeId}
                    options={themeOptions}
                    title={t.profile.theme}
                    onSelectTheme={nextTheme => {
                        if (nextTheme === currentThemeId) return
                        setTheme(nextTheme)
                    }}
                />
                <LanguagePickerModal
                    open={languageOpen}
                    onClose={() => setLanguageOpen(false)}
                    selectedLocale={locale}
                    options={getOrderedLanguageOptions(locale)}
                    title={t.auth.language}
                    onSelectLocale={(nextLocale) => {
                        if (nextLocale === locale) return
                        const localeMessages = {
                            localeChangeRateLimitExceeded: t.common.localeChangeRateLimitExceeded,
                            localeChangeRateLimitTryAgain: t.common.localeChangeRateLimitTryAgain,
                            saveFailed: t.profile.saveFailed,
                        }
                        if (!canApplyUserLocaleChange(localeMessages)) return
                        setAppLocale(nextLocale)
                        setCurrentLocale(nextLocale)
                        persistUserLocale(nextLocale, localeMessages)
                    }}
                />
            </>
            ) : null}
        </>
    )
}

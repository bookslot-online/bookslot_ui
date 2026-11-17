"use client"

import { useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { AnimatePresence, motion } from "framer-motion"
import clsx from "clsx"
import { Languages, MapPin, Menu, Monitor, Moon, Phone, Sun, SunMoon, X } from "lucide-react"
import { useTheme } from "next-themes"
import { useTranslation } from "@/lib/i18n/useTranslation"
import {
    RailCategoryIcon,
    SHOP_CATEGORY_NAV_ITEMS,
    shopCategoryNavItemsForCity,
    type CategoryId,
} from "@/components/sushiboss/CategoryRail"
import { CityPickerModal } from "@/components/sushiboss/CityPickerModal"
import { LanguagePickerModal } from "@/components/sushiboss/LanguagePickerModal"
import { ThemePickerModal, type AppThemeId } from "@/components/sushiboss/ThemePickerModal"
import { useShopCity } from "@/lib/sushiboss/useShopCity"
import { shopBranchDisplayLabel } from "@/lib/sushiboss/shopBranches"
import { getLocale, setLocale as setAppLocale } from "@/lib/i18n"
import { canApplyUserLocaleChange, persistUserLocale } from "@/lib/userLocalePersistence"
import { SHOP_LANGUAGE_OPTIONS, getOrderedLanguageOptions } from "@/lib/i18n/headerLocales"
import type { Locale } from "@/lib/i18n/types"

const springDrawer = { type: "spring" as const, stiffness: 400, damping: 34, mass: 0.85 }

const RAIL_ICON_PX = 32

function activeCategoryFromPath(pathname: string): CategoryId | null {
    const m = pathname.match(/^\/shop\/([^/]+)/)
    if (!m?.[1]) return null
    const id = m[1] as CategoryId
    return SHOP_CATEGORY_NAV_ITEMS.some(x => x.id === id) ? id : null
}

export function ShopCategoryMobileDrawerTrigger({ className }: { className?: string }) {
    const [open, setOpen] = useState(false)
    const [mounted, setMounted] = useState(false)
    const pathname = usePathname() || ""
    const t = useTranslation()

    const [cityOpen, setCityOpen] = useState(false)
    const [languageOpen, setLanguageOpen] = useState(false)
    const [themeOpen, setThemeOpen] = useState(false)
    const { theme, setTheme } = useTheme()
    const [themeMounted, setThemeMounted] = useState(false)
    const { branch, cityId, setBranchId } = useShopCity()
    const branchLabel = shopBranchDisplayLabel(branch)
    const navItems = useMemo(() => shopCategoryNavItemsForCity(cityId), [cityId])
    const [locale, setCurrentLocale] = useState<Locale>("uk")

    const activeId = activeCategoryFromPath(pathname)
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
        setMounted(true)
        setThemeMounted(true)
    }, [])

    useEffect(() => {
        const syncLocale = () => setCurrentLocale(getLocale())
        syncLocale()
        window.addEventListener("locale:changed", syncLocale)
        return () => window.removeEventListener("locale:changed", syncLocale)
    }, [])

    useEffect(() => {
        if (!open) return
        const prev = document.body.style.overflow
        document.body.style.overflow = "hidden"
        return () => {
            document.body.style.overflow = prev
        }
    }, [open])

    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setOpen(false)
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [open])

    const railRow =
        "flex min-h-12 w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2 text-left transition"

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className={clsx(
                    "touch-manipulation grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-black/10 bg-white/85 text-zinc-900 shadow-sm transition hover:bg-white dark:border-sushiboss-ash/20 dark:bg-white/10 dark:text-sushiboss-dust dark:hover:bg-white/[0.14]",
                    className
                )}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-label={t.shop.menuCategoriesAria}
            >
                <Menu className="h-5 w-5" strokeWidth={2} aria-hidden />
            </button>

            {mounted
                ? createPortal(
                      <AnimatePresence>
                          {open ? (
                              <>
                                  <motion.div
                                      key="scrim"
                                      role="presentation"
                                      initial={{ opacity: 0 }}
                                      animate={{ opacity: 1 }}
                                      exit={{ opacity: 0 }}
                                      transition={{ duration: 0.2 }}
                                      className="fixed inset-0 z-[55] bg-black/70 md:hidden"
                                      onPointerDown={() => setOpen(false)}
                                  />
                                  <motion.aside
                                      key="panel"
                                      role="dialog"
                                      aria-modal
                                      aria-label={t.shop.menuCategoriesTitle}
                                      initial={{ x: "-100%" }}
                                      animate={{ x: 0 }}
                                      exit={{ x: "-100%" }}
                                      transition={springDrawer}
                                      onPointerDown={e => e.stopPropagation()}
                                      className="fixed left-0 top-0 z-[56] flex h-dvh w-[min(18rem,88vw)] max-w-[20rem] flex-col border-r border-black/10 bg-zinc-50 shadow-[8px_0_40px_-16px_rgba(0,0,0,0.28)] dark:border-sushiboss-ash/12 dark:bg-sushiboss-onyx dark:shadow-[8px_0_48px_-16px_rgba(0,0,0,0.65)] md:hidden"
                                  >
                            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-black/10 px-3 py-2.5 pt-[max(0.5rem,env(safe-area-inset-top,0px))] dark:border-sushiboss-ash/10">
                                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sushiboss-brown">
                                    {t.shop.menuCategoriesTitle}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-black/10 bg-black/[0.04] text-zinc-800 transition hover:bg-black/[0.07] dark:border-sushiboss-ash/20 dark:bg-white/[0.06] dark:text-sushiboss-dust dark:hover:bg-white/[0.1]"
                                    aria-label={t.common.close}
                                >
                                    <X className="h-5 w-5" aria-hidden />
                                </button>
                            </div>

                            <nav className="custom-scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2 py-3">
                                {navItems.map(({ id, Icon }) => {
                                    const isActive = activeId === id
                                    return (
                                        <Link
                                            key={id}
                                            href={`/shop/${id}`}
                                            onClick={() => setOpen(false)}
                                            className={clsx(
                                                railRow,
                                                isActive
                                                    ? "border-sushiboss-brown/50 bg-sushiboss-brown/12 text-sushiboss-brown shadow-[0_0_20px_rgba(162,44,41,0.12)] dark:text-sushiboss-dust"
                                                    : "text-zinc-700 hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                                            )}
                                        >
                                            <span
                                                className="flex shrink-0 items-center justify-center"
                                                style={{ width: RAIL_ICON_PX, height: RAIL_ICON_PX }}
                                            >
                                                <RailCategoryIcon Icon={Icon} size={RAIL_ICON_PX} />
                                            </span>
                                            <span
                                                className={clsx(
                                                    "min-w-0 flex-1 text-sm font-medium leading-snug",
                                                    id === "pickupPromo" || id === "rolls99" ? "break-words" : "truncate"
                                                )}
                                            >
                                                {t.shop.categories[id]}
                                            </span>
                                        </Link>
                                    )
                                })}
                            </nav>

                            <div className="shrink-0 border-t border-black/10 px-2 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pt-2 dark:border-sushiboss-ash/10">
                                <div className="flex flex-col gap-1">
                                    <button
                                        type="button"
                                        onClick={() => setThemeOpen(true)}
                                        className={clsx(
                                            railRow,
                                            "text-zinc-600 hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                                        )}
                                        aria-label={`${t.profile.theme}: ${currentTheme.label}`}
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
                                            <SunMoon
                                                className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                                aria-hidden
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1 text-left text-xs font-medium tabular-nums text-zinc-800 dark:text-sushiboss-dust">
                                            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                                {t.profile.theme}
                                            </span>
                                            <span className="block break-words leading-snug">
                                                {currentTheme.label}
                                            </span>
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setLanguageOpen(true)}
                                        className={clsx(
                                            railRow,
                                            "text-zinc-600 hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                                        )}
                                        aria-label={`${t.auth.language}: ${currentLanguage.shortLabel}`}
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
                                            <Languages
                                                className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                                aria-hidden
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1 text-left text-xs font-medium tabular-nums text-zinc-800 dark:text-sushiboss-dust">
                                            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                                {t.auth.language}
                                            </span>
                                            <span className="block break-words leading-snug">
                                                {currentLanguage.label}
                                            </span>
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setCityOpen(true)}
                                        className={clsx(
                                            railRow,
                                            "text-zinc-600 hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                                        )}
                                        aria-label={`${t.shop.selectCity}: ${branchLabel}`}
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
                                            <MapPin
                                                className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                                aria-hidden
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1 text-left text-xs font-medium tabular-nums text-zinc-800 dark:text-sushiboss-dust">
                                            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                                {t.shop.location}
                                            </span>
                                            <span className="block break-words leading-snug">
                                                {branchLabel}
                                            </span>
                                        </span>
                                    </button>
                                    <a
                                        href={`tel:${branch.phoneE164}`}
                                        className={clsx(
                                            railRow,
                                            "text-zinc-600 hover:border-black/10 hover:bg-black/[0.04] hover:text-zinc-900 dark:text-sushiboss-ash dark:hover:border-sushiboss-ash/20 dark:hover:bg-white/[0.04] dark:hover:text-sushiboss-dust"
                                        )}
                                        aria-label={branch.phoneDisplay}
                                    >
                                        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
                                            <Phone
                                                className="h-[22px] w-[22px] stroke-[1.5] text-sushiboss-brown dark:text-sushiboss-dust"
                                                aria-hidden
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1 text-left text-xs font-medium tabular-nums text-zinc-800 dark:text-sushiboss-dust">
                                            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500 dark:text-sushiboss-ash/80">
                                                {t.auth.phone}
                                            </span>
                                            <span className="block break-words leading-snug">
                                                {branch.phoneDisplay}
                                            </span>
                                        </span>
                                    </a>
                                </div>
                            </div>
                                  </motion.aside>
                              </>
                          ) : null}
                      </AnimatePresence>,
                      document.body
                  )
                : null}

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
    )
}

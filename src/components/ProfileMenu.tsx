// components/ProfileMenu.tsx
"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import React, { useEffect, useMemo, useRef, useState } from "react"
import { useTheme } from "next-themes"
import {
    User as UserIcon,
    Shield,
    LogOut,
    Sun,
    Moon,
    Monitor,
    ServerCog,
    LogIn,
    User2,
    UserPlus,
    Languages,
    ChevronDown,
    Check,
    Package,
    ChartNoAxesCombined,
    Bike,
    SquareTerminal,
    ShoppingBag,
    MessageSquareWarning,
    MessagesSquare,
    Ticket,
} from "lucide-react"
import clsx from "clsx"
import { useTranslation } from "@/lib/i18n/useTranslation"
import { setLocale, getLocale, type Locale } from "@/lib/i18n"
import { getOrderedLanguageOptions } from "@/lib/i18n/headerLocales"
import { fetchJSON } from "@/lib/api"
import { hasAnyRole } from "@/lib/auth/jwtRoles"
import { persistUserLocale, canApplyUserLocaleChange } from "@/lib/userLocalePersistence"
import {
    AUTH_TOKEN_KEY,
    clearAllAuthSessions,
    getFullAuthToken,
    isFullyAuthenticated,
    isFullyAuthenticatedInToken,
    normalizeIncompleteAuthState,
} from "@/lib/auth/authSession"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

type JwtClaims = {
    sub?: string
    email?: string
    roles?: string[]
    firstName?: string
    lastName?: string
    deviceId?: string
    [k: string]: unknown
}

// Proper Base64URL -> UTF-8 JSON decode (prevents mojibake for Ukrainian/Unicode names)
function decodeJwt(token?: string | null): JwtClaims | null {
    if (!token) return null
    try {
        const parts = token.split(".")
        if (parts.length < 2) return null
        const payload = parts[1] // base64url
        // convert base64url -> base64
        let b64 = payload.replace(/-/g, "+").replace(/_/g, "/")
        // pad to length % 4 === 0
        const pad = b64.length % 4
        if (pad) b64 += "=".repeat(4 - pad)
        // decode to bytes
        const binary = atob(b64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
        // UTF‑8 decode
        const json = new TextDecoder("utf-8").decode(bytes)
        return JSON.parse(json)
    } catch {
        return null
    }
}

export default function ProfileMenu() {
    const [open, setOpen] = useState(false)
    const [languageMenuOpen, setLanguageMenuOpen] = useState(false)
    const ref = useRef<HTMLDivElement | null>(null)
    const languageMenuRef = useRef<HTMLDivElement | null>(null)
    const router = useRouter()
    const pathname = usePathname()

    const [token, setToken] = useState<string | null>(null)
    const [claims, setClaims] = useState<JwtClaims | null>(null)
    const isLoggedIn = Boolean(token && claims?.sub && isFullyAuthenticatedInToken(token))

    const syncFromStorage = () => {
        if (normalizeIncompleteAuthState()) {
            setToken(null)
            setClaims(null)
            return
        }
        const t = getFullAuthToken()
        if (!t || !isFullyAuthenticated()) {
            setToken(null)
            setClaims(null)
            return
        }
        setToken(t)
        const decoded = decodeJwt(t)
        if (!decoded || !decoded.sub) {
            clearAllAuthSessions()
            setToken(null)
            setClaims(null)
            return
        }
        setClaims(decoded)
    }

    const refreshProfile = async () => {
        if (!isFullyAuthenticated()) {
            setClaims(null)
            return
        }
        const token = getFullAuthToken()
        if (!token) {
            setClaims(null)
            return
        }
        try {
            const res = await fetch(`${API_BASE}/api/v1/users/me`, {
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                credentials: "include",
            })
            if (res.ok) {
                const u = await res.json() as {
                    firstName?: string
                    lastName?: string
                    email?: string
                    roles?: string[]
                }
                setClaims((c) => ({
                    ...(c || {}),
                    firstName: u.firstName,
                    lastName: u.lastName,
                    email: u.email ?? (c?.email || undefined),
                    // Roles stay from the JWT token — middleware gates access by token roles,
                    // so the menu must reflect what the token actually grants (not the API).
                }))
            } else if (res.status === 401 || res.status === 403) {
                // Token expired or invalid - clear auth data
                clearAllAuthSessions()
                setToken(null)
                setClaims(null)
                window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "token-expired" } }))
            }
        } catch {
            if (!getFullAuthToken()) {
                setClaims(null)
            }
        }
    }

    useEffect(() => {
        syncFromStorage()
        // fetch once on mount so name is correct even after hard reload
        refreshProfile()

        const onAuthChanged = () => {
            syncFromStorage()
            refreshProfile()
        }
        window.addEventListener("auth:changed", onAuthChanged)

        const onStorage = (e: StorageEvent) => {
            if (e.key === AUTH_TOKEN_KEY) {
                syncFromStorage()
                refreshProfile()
            }
        }
        window.addEventListener("storage", onStorage)

        return () => {
            window.removeEventListener("auth:changed", onAuthChanged)
            window.removeEventListener("storage", onStorage)
        }
    }, [pathname])

    // Close language menu when main menu closes
    useEffect(() => {
        if (!open) {
            setLanguageMenuOpen(false)
        }
    }, [open])

    // Close language menu when clicking outside (but don't close ProfileMenu)
    useEffect(() => {
        if (!languageMenuOpen) return
        
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node
            
            // Check if click is outside language menu
            const isOutsideLanguageMenu = 
                languageMenuRef.current && 
                !languageMenuRef.current.contains(target)
            
            // If click is outside language menu, close it
            // (ProfileMenu will remain open)
            if (isOutsideLanguageMenu) {
                setLanguageMenuOpen(false)
            }
        }

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                setLanguageMenuOpen(false)
            }
        }

        // Use capture phase to catch clicks earlier
        document.addEventListener("mousedown", handleClickOutside, true)
        document.addEventListener("keydown", handleEscape)

        return () => {
            document.removeEventListener("mousedown", handleClickOutside, true)
            document.removeEventListener("keydown", handleEscape)
        }
    }, [languageMenuOpen])

    // Close ProfileMenu when clicking outside (but only if language menu is not open)
    useEffect(() => {
        if (!open) return

        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node
            
            // If language menu is open, don't process ProfileMenu closing
            // Language menu will handle its own closing logic
            if (languageMenuOpen) {
                return
            }
            
            // Check if click is outside ProfileMenu
            const isOutsideProfileMenu = ref.current && !ref.current.contains(target)
            
            // Also check if click is outside language menu (in case it's still in DOM)
            const isOutsideLanguageMenu = 
                !languageMenuRef.current || 
                !languageMenuRef.current.contains(target)
            
            // Close ProfileMenu only if click is outside both
            if (isOutsideProfileMenu && isOutsideLanguageMenu) {
                setOpen(false)
            }
        }

        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                // If language menu is open, close it first
                if (languageMenuOpen) {
                    setLanguageMenuOpen(false)
                } else {
                    setOpen(false)
                }
            }
        }

        document.addEventListener("mousedown", handleClickOutside, true)
        document.addEventListener("keydown", handleEscape)

        return () => {
            document.removeEventListener("mousedown", handleClickOutside, true)
            document.removeEventListener("keydown", handleEscape)
        }
    }, [open, languageMenuOpen])

    const { theme, resolvedTheme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    // Always start with "uk" to match server-side rendering
    const [currentLocale, setCurrentLocale] = useState<Locale>("uk")
    const t = useTranslation()
    
    useEffect(() => {
        setMounted(true)
        // Sync locale after mount
        setCurrentLocale(getLocale())
    }, [])
    
    // Listen for locale changes
    useEffect(() => {
        if (!mounted) return
        const handleLocaleChange = (e: Event) => {
            const detail = (e as CustomEvent).detail
            const newLocale = (detail?.locale as Locale | undefined) ?? getLocale()
            setCurrentLocale(newLocale)
        }
        window.addEventListener("locale:changed", handleLocaleChange)
        return () => window.removeEventListener("locale:changed", handleLocaleChange)
    }, [mounted])
    
    const currentChoice = mounted ? theme ?? "system" : "system"
    const themeOptions = useMemo(
        () => [
            { id: "system", icon: <Monitor size={14} />, label: t.profile.system },
            { id: "dark", icon: <Moon size={14} />, label: t.profile.dark },
            { id: "light", icon: <Sun size={14} />, label: t.profile.light },
        ],
        [t]
    )
    
    const languageOptions: { id: Locale; label: string; shortLabel: string; flag: string }[] = useMemo(
        () => getOrderedLanguageOptions(currentLocale),
        [currentLocale]
    )

    const roles = claims?.roles || []
    const canViewAdmin = hasAnyRole(roles, ["ADMIN", "SUPERADMIN"])
    const canViewAnalytics = hasAnyRole(roles, ["ANALYST", "ADMIN", "SUPERADMIN"])
    const canViewCourier = hasAnyRole(roles, ["COURIER", "ADMIN", "SUPERADMIN"])
    const canViewVenue = hasAnyRole(roles, ["VENUE", "ADMIN", "SUPERADMIN"])

    const fullName =
        isLoggedIn && (claims?.firstName || claims?.lastName)
            ? `${claims?.firstName || ""} ${claims?.lastName || ""}`.trim()
            : ""

    const displayNearIcon = isLoggedIn && fullName ? fullName : t.common.guest

    return (
        <div className="relative" ref={ref} suppressHydrationWarning>
            <div className="flex items-center gap-2" suppressHydrationWarning>
        <span
            className="hidden min-w-0 max-w-[220px] truncate text-sm text-zinc-800 dark:text-zinc-100 md:inline md:flex-none"
            title={displayNearIcon}
            dir="auto"
            suppressHydrationWarning
        >
          {displayNearIcon}
        </span>
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white/80 shadow-sm transition hover:bg-white/95 dark:border-white/10 dark:bg-white/10 dark:hover:bg-white/15 sm:h-9 sm:w-9"
                    aria-haspopup="menu"
                    aria-expanded={open}
                >
                    <User2 size={16} className="text-zinc-900 dark:text-zinc-100" />
                </button>
            </div>

            {open && (
                <>
                    {/* Language Menu Dropdown - positioned to the left of ProfileMenu */}
                    {languageMenuOpen && (
                        <LanguageMenu
                            ref={languageMenuRef}
                            isOpen={languageMenuOpen}
                            currentLocale={currentLocale}
                            languageOptions={languageOptions}
                            onSelect={async (locale) => {
                                const localeMessages = {
                                    localeChangeRateLimitExceeded: t.common.localeChangeRateLimitExceeded,
                                    localeChangeRateLimitTryAgain: t.common.localeChangeRateLimitTryAgain,
                                    saveFailed: t.profile.saveFailed,
                                }
                                // Rate limit must block the UI switch too — not only API persist.
                                if (isLoggedIn && !canApplyUserLocaleChange(localeMessages)) {
                                    return
                                }
                                // Update locale in app immediately. setLocale() already
                                // persists to localStorage/cookie and dispatches the
                                // "locale:changed" event — do NOT dispatch it again
                                // manually (a second dispatch without a detail can race
                                // with the first and cause mixed-language renders).
                                setLocale(locale)
                                setCurrentLocale(locale)
                                setLanguageMenuOpen(false)

                                // If user is logged in, save to database
                                if (isLoggedIn) {
                                    persistUserLocale(locale, localeMessages)
                                }
                            }}
                            translation={t.auth.language}
                        />
                    )}

                    {/* Profile Menu */}
                    <div 
                        className="absolute right-0 z-50 mt-2 w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-black/10 bg-white/95 shadow-xl backdrop-blur-xl dark:border-sushiboss-ash/20 dark:bg-[#0b120e] dark:backdrop-blur-none sm:w-72"
                        onClick={(e) => {
                            // Close language menu when clicking on ProfileMenu
                            if (languageMenuOpen) {
                                e.stopPropagation()
                                setLanguageMenuOpen(false)
                            }
                        }}
                        ref={(el) => {
                            if (el) {
                                const height = el.offsetHeight
                                el.style.setProperty("--profile-menu-height", `${height}px`)
                                // Also set it on the parent for LanguageMenu to access
                                if (ref.current) {
                                    ref.current.style.setProperty("--profile-menu-height", `${height}px`)
                                }
                            }
                        }}
                    >
                    <div className="border-b border-black/10 px-4 py-3 dark:border-sushiboss-ash/10">
                        <div className="text-sm font-semibold text-zinc-900 dark:text-sushiboss-dust">
                            {isLoggedIn ? (fullName || claims?.sub || t.common.user) : t.common.guest}
                        </div>

                        <div className="mt-3">
                            {/* Language Switcher and Theme Switcher on the same line */}
                            <div className="flex items-center gap-2">
                                {/* Language Switcher Button */}
                                <button
                                    type="button"
                                    onClick={() => setLanguageMenuOpen((prev) => !prev)}
                                    className={clsx(
                                        "inline-flex items-center gap-1.5 px-2.5 h-10 rounded-lg border transition-all shrink-0",
                                        "bg-white/90 dark:bg-[#0f1712] border-black/10 dark:border-sushiboss-ash/20",
                                        "hover:bg-white/95 dark:hover:bg-[#162019] active:scale-[0.98]",
                                        languageMenuOpen && "bg-white/95 dark:bg-[#1a2520] ring-2 ring-fuchsia-500/20"
                                    )}
                                    aria-expanded={languageMenuOpen}
                                    aria-haspopup="true"
                                    aria-label={t.auth.language}
                                >
                                    <Languages 
                                        size={14} 
                                        className={clsx(
                                            "text-zinc-700 dark:text-zinc-300 shrink-0 transition-colors",
                                            languageMenuOpen && "text-fuchsia-600 dark:text-fuchsia-400"
                                        )} 
                                    />
                                    <span className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                                        {languageOptions.find((opt) => opt.id === currentLocale)?.shortLabel || "EN"}
                                    </span>
                                    <ChevronDown 
                                        size={12} 
                                        className={clsx(
                                            "text-zinc-500 dark:text-zinc-400 transition-transform duration-200 shrink-0",
                                            languageMenuOpen && "rotate-180"
                                        )} 
                                        aria-hidden="true"
                                    />
                                </button>
                                
                                {/* Theme Switcher - fixed width as before */}
                                <div className="inline-flex items-center gap-1 p-1 rounded-lg border border-black/10 dark:border-sushiboss-ash/20 bg-white/90 dark:bg-[#0f1712]">
                                    {themeOptions.map((opt) => {
                                        const active = currentChoice === opt.id
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                disabled={!mounted}
                                                onClick={() => setTheme(opt.id as "system" | "dark" | "light")}
                                                className={clsx(
                                                    "w-8 h-8 rounded-md grid place-items-center transition",
                                                    active
                                                        ? "bg-black/10 dark:bg-[#1a2520] text-zinc-900 dark:text-zinc-100 border border-black/10 dark:border-sushiboss-ash/25 shadow-sm"
                                                        : "text-zinc-700 dark:text-zinc-300 hover:bg-black/5 dark:hover:bg-[#162019]"
                                                )}
                                                aria-pressed={active}
                                                title={opt.label + (opt.id === "system" && mounted ? ` (${resolvedTheme})` : "")}
                                            >
                                                {opt.icon}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="py-1">
                        {isLoggedIn ? (
                            <>
                                <Item href="/shop/cart" icon={<ShoppingBag size={16} />} label={t.shop.cartTitle} onClose={() => setOpen(false)} />
                                <Item href="/protected/account" icon={<UserIcon size={16} />} label={t.profile.account} onClose={() => setOpen(false)} />
                                <Item href="/protected/account/orders" icon={<Package size={16} />} label={t.profile.myOrders} onClose={() => setOpen(false)} />
                                <Item href="/protected/account/security" icon={<Shield size={16} />} label={t.profile.security} onClose={() => setOpen(false)} />
                                {!canViewAdmin && (
                                    <Item
                                        href="/protected/account/complaints"
                                        icon={<MessagesSquare size={16} />}
                                        label={t.profile.feedbackMyReports}
                                        onClose={() => setOpen(false)}
                                    />
                                )}
                                <Item href="/protected/account/security/feedback" icon={<MessageSquareWarning size={16} />} label={t.profile.securitySubNavFeedback} onClose={() => setOpen(false)} />
                                {canViewCourier && <Item href="/protected/courier" icon={<Bike size={16} />} label={t.profile.courierPanel} onClose={() => setOpen(false)} />}
                                {canViewVenue && <Item href="/protected/venue" icon={<SquareTerminal size={16} />} label={t.profile.venuePanel} onClose={() => setOpen(false)} />}
                                {canViewAnalytics && <Item href="/protected/analytics" icon={<ChartNoAxesCombined size={16} />} label={t.profile.analyticsPanel} onClose={() => setOpen(false)} />}
                                {canViewVenue && <Item href="/protected/venue/promo-codes" icon={<Ticket size={16} />} label={t.profile.promoCodes} onClose={() => setOpen(false)} />}
                                {/*<Item href="/protected/account/usage" icon={<BarChart2 size={16} />} label={t.profile.usage} onClose={() => setOpen(false)} />*/} {/*TODO: Someday*/}
                                {/*<Item href="/protected/account/progress" icon={<Trophy size={16} />} label={t.profile.achievements} onClose={() => setOpen(false)} />*/} {/*TODO: Someday*/}
                                {canViewAdmin && <Item href="/protected/admin" icon={<ServerCog size={16} />} label={t.profile.forAdministrators} onClose={() => setOpen(false)} />}

                                <div className="my-1 h-px bg-black/10 dark:bg-white/10" />

                                <button
                                    type="button"
                                    className="w-full px-4 py-2 flex items-center gap-3 text-sm text-red-500 hover:bg-red-500/10 transition"
                                    onClick={async () => {
                                        setOpen(false)
                                        
                                        // Get token and deviceId before clearing
                                        const token = localStorage.getItem("auth_token")
                                        const decoded = decodeJwt(token)
                                        const deviceId = decoded?.deviceId as string | undefined
                                        
                                        // Delete session from database if deviceId is available
                                        if (token && deviceId) {
                                            try {
                                                await fetchJSON<void>(`${API_BASE}/api/v1/users/sessions/${deviceId}`, { method: "DELETE" })
                                            } catch (error) {
                                                // Log error but continue with logout even if API call fails
                                                console.error("Failed to delete session from database:", error)
                                            }
                                        }
                                        
                                        // Clear local storage and cookies
                                        clearAllAuthSessions()
                                        window.dispatchEvent(new CustomEvent("auth:changed", { detail: { reason: "logout" } }))
                                        router.replace("/auth/login")
                                    }}
                                >
                                    <LogOut size={16} />
                                    <span className="flex-1 text-left">{t.auth.logout}</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <Item href="/shop/cart" icon={<ShoppingBag size={16} />} label={t.shop.cartTitle} onClose={() => setOpen(false)} />
                                <button
                                    type="button"
                                    className="w-full px-4 py-2 flex items-center gap-3 text-sm text-zinc-900 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
                                    onClick={() => {
                                        setOpen(false)
                                        const next = pathname || "/"
                                        router.push(`/auth/login?next=${encodeURIComponent(next.startsWith("/auth/") ? "/" : next)}`)
                                    }}
                                >
                                    <LogIn size={16} />
                                    <span className="flex-1 text-left">{t.auth.login}</span>
                                </button>
                                <button
                                    type="button"
                                    className="w-full px-4 py-2 flex items-center gap-3 text-sm text-zinc-900 dark:text-zinc-100 hover:bg-black/5 dark:hover:bg-white/10 transition"
                                    onClick={() => {
                                        setOpen(false)
                                        router.push("/auth/register")
                                    }}
                                >
                                    <UserPlus size={16} />
                                    <span className="flex-1 text-left">{t.auth.register}</span>
                                </button>
                            </>
                        )}
                    </div>
                    </div>
                </>
            )}
        </div>
    )
}

/**
 * Language Menu Component
 * Dropdown menu for language selection, positioned to the left of ProfileMenu
 */
interface LanguageMenuProps {
    isOpen: boolean
    currentLocale: Locale
    languageOptions: { id: Locale; label: string; shortLabel: string; flag: string }[]
    onSelect: (locale: Locale) => void
    translation: string
}

const LanguageMenu = React.forwardRef<HTMLDivElement, LanguageMenuProps>(
    ({ isOpen, currentLocale, languageOptions, onSelect, translation }, ref) => {
        if (!isOpen) return null

        return (
            <div
                ref={ref}
                className={clsx(
                    "z-[60] flex w-64 max-w-[min(calc(100vw-1.5rem),20rem)] flex-col rounded-2xl border border-black/10 bg-white/95 shadow-xl backdrop-blur-xl transition-all duration-200 ease-out dark:border-sushiboss-ash/20 dark:bg-[#0b120e] dark:backdrop-blur-none",
                    "max-sm:fixed max-sm:left-1/2 max-sm:top-[max(4.5rem,12svh)] max-sm:-translate-x-1/2 max-sm:max-h-[min(32rem,72dvh)] max-sm:w-[min(calc(100vw-1.25rem),20rem)]",
                    "sm:absolute sm:right-[calc(100%+1rem)] sm:top-2 sm:max-h-[var(--profile-menu-height,auto)] sm:translate-x-0"
                )}
                onClick={(e) => {
                    // Prevent clicks inside language menu from closing ProfileMenu
                    e.stopPropagation()
                }}
            >
                {/* Header */}
                <div className="shrink-0 border-b border-black/10 px-4 py-3 dark:border-sushiboss-ash/10">
                    <div className="text-sm font-semibold text-zinc-900 dark:text-sushiboss-dust">
                        {translation}
                    </div>
                </div>

                {/* Scrollable language list */}
                <div className="flex-1 overflow-y-auto py-1 min-h-0">
                    {languageOptions.map((opt) => {
                        const active = currentLocale === opt.id
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => onSelect(opt.id)}
                                className={clsx(
                                    "w-full px-4 py-2.5 flex items-center gap-3 text-sm transition-all text-left",
                                    "hover:bg-black/5 dark:hover:bg-[#162019]",
                                    active
                                        ? "bg-black/5 dark:bg-[#1a2520] text-zinc-900 dark:text-zinc-100 font-medium"
                                        : "text-zinc-700 dark:text-zinc-300"
                                )}
                                aria-selected={active}
                                role="option"
                            >
                                <span className="text-lg leading-none shrink-0" aria-hidden="true">
                                    {opt.flag}
                                </span>
                                <span className="flex-1">{opt.label}</span>
                                {active && (
                                    <Check
                                        size={16}
                                        className="text-zinc-900 dark:text-zinc-100 shrink-0"
                                        aria-hidden="true"
                                    />
                                )}
                            </button>
                        )
                    })}
                </div>
            </div>
        )
    }
)
LanguageMenu.displayName = "LanguageMenu"

function Item({ href, icon, label, onClose }: { href: string; icon: React.ReactNode; label: string; onClose?: () => void }) {
    return (
        <Link
            href={href}
            onClick={onClose}
            className="px-4 py-2 flex items-center gap-3 text-sm transition hover:bg-black/5 dark:hover:bg-white/10"
        >
            <span className="shrink-0 opacity-80">{icon}</span>
            <span className="flex-1 text-zinc-900 dark:text-zinc-100">{label}</span>
        </Link>
    )
}
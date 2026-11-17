"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { getLocale, setLocale, normalizeLocale } from "@/lib/i18n"

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:9999"

import { fetchJSON } from "@/lib/api"
import { syncPersistedLocaleFromUser } from "@/lib/userLocalePersistence"

// Global flag to ensure locale is loaded only once across the entire app
let globalLocaleLoaded = false

/**
 * Centralized component that initializes locale on app load
 * - For authenticated users: loads locale from API (once)
 * - For public routes: uses localStorage/cookie/browser detection
 * - Ensures locale is set before any components render
 * - Prevents multiple API calls using global flag
 */
export function LocaleInitializer() {
    const hasInitializedRef = useRef(false)
    const pathname = usePathname()

    const syncLocaleFromProfile = async () => {
        try {
            const user = await fetchJSON<{ locale?: string }>(`${API_BASE}/api/v1/users/me`, undefined, true)
            const normalizedLocale = normalizeLocale(user?.locale)
            if (normalizedLocale) {
                syncPersistedLocaleFromUser(normalizedLocale)
                const storedLocale = localStorage.getItem("app_locale")
                if (storedLocale !== normalizedLocale) {
                    setLocale(normalizedLocale)
                }
            }
        } catch {
            // Ignore auth errors and keep current locale
        }
    }

    useEffect(() => {
        // Skip if already initialized (prevents re-initialization on re-renders)
        if (hasInitializedRef.current || globalLocaleLoaded) {
            return
        }
        
        const initializeLocale = async () => {
            try {
                // Skip API call if we're on an auth page to prevent redirect loops
                const isAuthPage = pathname?.startsWith("/auth/")
                
                // Try to load user locale from API (for authenticated users)
                // This will work for protected routes, fail silently for public routes
                if (!isAuthPage) {
                    try {
                        await syncLocaleFromProfile()
                        globalLocaleLoaded = true
                        hasInitializedRef.current = true
                        return
                    } catch {
                        // Not authenticated or API unavailable - use cached locale
                        // This is expected for public routes - silently continue
                    }
                }
                
                // Fallback: use locale from localStorage/cookie/browser
                const locale = getLocale()
                setLocale(locale)
                globalLocaleLoaded = true
                hasInitializedRef.current = true
            } catch {
                // Final fallback: use default locale
                const locale = getLocale()
                setLocale(locale)
                globalLocaleLoaded = true
                hasInitializedRef.current = true
            }
        }
        
        initializeLocale()
    }, [pathname])

    useEffect(() => {
        const handleAuthChanged = (e: Event) => {
            const detail = (e as CustomEvent<{ reason?: string }>).detail
            const reason = detail?.reason
            if (
                reason === "locale-updated" ||
                reason === "phone-updated" ||
                reason === "email-updated" ||
                reason === "profile-updated" ||
                reason === "delivery-updated"
            ) {
                return
            }
            void syncLocaleFromProfile()
        }
        window.addEventListener("auth:changed", handleAuthChanged)
        return () => window.removeEventListener("auth:changed", handleAuthChanged)
    }, [])

    return null
}


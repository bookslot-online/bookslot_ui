"use client"

import { createContext, useContext, useMemo, useState, useEffect, useRef, createElement } from "react"
import { getTranslations, getLocale, normalizeLocale, type Translations, type Locale } from "./index"

type I18nContextValue = {
    initialLocale?: Locale
}

export const I18nContext = createContext<I18nContextValue>({})

export function I18nProvider({
    initialLocale,
    children,
}: {
    initialLocale?: Locale
    children: React.ReactNode
}) {
    return createElement(I18nContext.Provider, { value: { initialLocale } }, children)
}

/**
 * Client-only: read locale from cookie / localStorage / browser before first paint.
 * Used so shop catalog titles match the language picker (SSR alone cannot read storage).
 */
export function getClientInitialLocale(): Locale {
    // Try to get from cookie first (for SSR consistency)
    const cookieMatch = document.cookie.match(/app_locale=([^;]+)/)
    if (cookieMatch) {
        const cookieLocale = normalizeLocale(cookieMatch[1])
        if (cookieLocale) return cookieLocale
    }
    
    // Try to get stored locale synchronously
    const stored = localStorage.getItem("app_locale") as string | null
    const storedLocale = normalizeLocale(stored)
    if (storedLocale) return storedLocale
    
    // Try user locale
    const userLocale = localStorage.getItem("user_locale") as string | null
    const normalizedUserLocale = normalizeLocale(userLocale)
    if (normalizedUserLocale) return normalizedUserLocale
    
    // Detect from browser synchronously
    const browserLang = navigator.language || navigator.languages?.[0] || "en"
    const langParts = browserLang.split("-")
    const langCode = langParts[0].toLowerCase()
    const regionCode = langParts[1]?.toUpperCase()
    
    const normalizedBrowserLocale = normalizeLocale(`${langCode}${regionCode ? `-${regionCode}` : ""}`)
    return normalizedBrowserLocale || "en"
}

/**
 * React hook for translations
 * Usage: const t = useTranslation(); t.common.save
 * Automatically updates when locale changes
 * 
 * Now uses synchronous locale detection to prevent flash of wrong language
 */
export function useTranslation(): Translations {
    const { initialLocale } = useContext(I18nContext)
    const initialServerLocale = initialLocale || "en"
    const [locale, setLocaleState] = useState<Locale>(initialServerLocale)
    const hasInitializedRef = useRef(false)

    // One-time client-side locale sync: the SSR locale (from cookie) may differ from what the
    // client actually has in localStorage. Runs only once and never re-runs.
    useEffect(() => {
        if (hasInitializedRef.current) return
        hasInitializedRef.current = true
        const clientLocale = getClientInitialLocale()
        if (clientLocale !== initialServerLocale) {
            setLocaleState(clientLocale)
        }
        const actualLocale = getLocale()
        if (actualLocale !== initialServerLocale && actualLocale !== clientLocale) {
            setLocaleState(actualLocale)
        }
    }, [initialServerLocale])

    // Subscribe to locale changes for the lifetime of the component. The handler reads the
    // current locale from storage (not from the closure), so it must NOT be re-subscribed on
    // every locale change — re-subscribing on `[locale]` races with the dispatched event and
    // can drop the very first user-triggered switch (the "first switch doesn't translate" bug).
    useEffect(() => {
        const handleLocaleChange = (e: Event) => {
            // Prefer the locale carried in the event detail (set by setLocale). This avoids
            // calling getLocale(), which may re-enter setLocale() for normalization and
            // dispatch a second locale:changed event — a source of mixed-language renders.
            const detail = (e as CustomEvent).detail
            const newLocale = (detail?.locale as Locale | undefined) ?? getLocale()
            setLocaleState(newLocale)
        }
        window.addEventListener("locale:changed", handleLocaleChange)
        return () => {
            window.removeEventListener("locale:changed", handleLocaleChange)
        }
    }, [])

    return useMemo(() => {
        return getTranslations(locale)
    }, [locale])
}

/**
 * React hook for translation function with interpolation
 * Usage: const t = useTranslate(); t("common.save")
 */
export function useTranslate() {
    const { initialLocale } = useContext(I18nContext)
    const initialServerLocale = initialLocale || "en"
    const [locale, setLocaleState] = useState<Locale>(initialServerLocale)
    const hasInitializedRef = useRef(false)

    useEffect(() => {
        if (hasInitializedRef.current) return
        hasInitializedRef.current = true
        const clientLocale = getClientInitialLocale()
        if (clientLocale !== initialServerLocale) {
            setLocaleState(clientLocale)
        }
        const actualLocale = getLocale()
        if (actualLocale !== initialServerLocale && actualLocale !== clientLocale) {
            setLocaleState(actualLocale)
        }
    }, [initialServerLocale])

    useEffect(() => {
        const handleLocaleChange = (e: Event) => {
            const detail = (e as CustomEvent).detail
            const newLocale = (detail?.locale as Locale | undefined) ?? getLocale()
            setLocaleState(newLocale)
        }
        window.addEventListener("locale:changed", handleLocaleChange)
        return () => {
            window.removeEventListener("locale:changed", handleLocaleChange)
        }
    }, [])

    return useMemo(() => {
        return (path: string, params?: Record<string, string | number>) => {
            const keys = path.split(".")
            let value: unknown = getTranslations(locale) as unknown as Record<string, unknown>

            for (const key of keys) {
                value = (value as Record<string, unknown>)?.[key]
                if (value === undefined) {
                    console.warn(`Translation key not found: ${path}`)
                    return path
                }
            }

            if (typeof value !== "string") {
                console.warn(`Translation value is not a string: ${path}`)
                return path
            }

            if (params) {
                return value.replace(/\{(\w+)\}/g, (match, key) => {
                    return params[key]?.toString() ?? match
                })
            }

            return value
        }
    }, [locale])
}


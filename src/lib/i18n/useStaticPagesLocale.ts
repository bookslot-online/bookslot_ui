"use client"

import { useContext, useEffect, useState } from "react"
import { getLocale, type Locale } from "./index"
import { I18nContext } from "./useTranslation"

/**
 * Locale for static info pages (about, payment, shelf-life, …).
 * First paint matches SSR via {@link I18nProvider} cookie locale; after mount syncs storage + live changes.
 */
export function useStaticPagesLocale(): Locale {
    const { initialLocale } = useContext(I18nContext)
    const [locale, setLocale] = useState<Locale>(() => initialLocale ?? "en")

    useEffect(() => {
        const sync = (e?: Event) => {
            const detail = e ? (e as CustomEvent).detail : undefined
            const newLocale = (detail?.locale as Locale | undefined) ?? getLocale()
            setLocale(newLocale)
        }
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    return locale
}

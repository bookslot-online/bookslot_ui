"use client"

import { useEffect } from "react"
import { useTranslation } from "@/lib/i18n/useTranslation"

/**
 * Client component that updates the document title dynamically
 * when the user changes the language
 */
export function DynamicTitle() {
    const t = useTranslation()
    
    useEffect(() => {
        document.title = t.common.appName
    }, [t.common.appName])
    
    return null
}

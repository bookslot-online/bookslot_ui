"use client"

import { useEffect } from "react"
import { SUSHIBOSS_FAVICON } from "@/components/sushiboss/SushibossBrandLogo"

/** Ensures the tab favicon points at the SushiBoss panda mark. */
export function DynamicFavicon() {
    useEffect(() => {
        const links = document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="apple-touch-icon"]')

        links.forEach((link) => {
            link.type = "image/png"
            link.href = SUSHIBOSS_FAVICON
        })

        if (links.length === 0) {
            const link = document.createElement("link")
            link.rel = "icon"
            link.type = "image/png"
            link.href = SUSHIBOSS_FAVICON
            document.head.appendChild(link)
        }
    }, [])

    return null
}

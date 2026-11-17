import { useEffect } from "react"

const MOBILE_MEDIA_QUERY = "(max-width: 768px)"

/** Locks background scroll on mobile while a modal is open and restores position on close. */
export function useModalScrollLock(open: boolean) {
    useEffect(() => {
        if (!open || typeof window === "undefined") return
        if (!window.matchMedia(MOBILE_MEDIA_QUERY).matches) return

        const scrollY = window.scrollY
        const { style } = document.body
        const previous = {
            overflow: style.overflow,
            position: style.position,
            top: style.top,
            width: style.width,
        }

        style.overflow = "hidden"
        style.position = "fixed"
        style.top = `-${scrollY}px`
        style.width = "100%"

        return () => {
            style.overflow = previous.overflow
            style.position = previous.position
            style.top = previous.top
            style.width = previous.width
            window.scrollTo(0, scrollY)
        }
    }, [open])
}

export function isMobileViewport(): boolean {
    return typeof window !== "undefined" && window.matchMedia(MOBILE_MEDIA_QUERY).matches
}

export function restoreScrollPosition(scrollY: number) {
    if (!isMobileViewport()) return
    const apply = () => window.scrollTo({ top: scrollY, left: 0, behavior: "auto" })
    requestAnimationFrame(() => {
        apply()
        requestAnimationFrame(apply)
    })
    window.setTimeout(apply, 100)
    window.setTimeout(apply, 250)
}

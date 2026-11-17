"use client"

import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { createPortal } from "react-dom"

const VIEWPORT_PAD = 12
const ANCHOR_GAP = 8
const MAX_WIDTH_PX = 320

function clampTooltipPosition(anchor: DOMRect, tooltip: HTMLElement) {
    const vw = window.innerWidth
    const vh = window.innerHeight
    const width = Math.min(MAX_WIDTH_PX, Math.max(0, vw - VIEWPORT_PAD * 2))
    tooltip.style.width = `${width}px`
    const tw = tooltip.offsetWidth
    const th = tooltip.offsetHeight

    let left = anchor.left + anchor.width / 2 - tw / 2
    left = Math.min(Math.max(VIEWPORT_PAD, left), vw - tw - VIEWPORT_PAD)

    let top = anchor.top - th - ANCHOR_GAP
    if (top < VIEWPORT_PAD) {
        top = anchor.bottom + ANCHOR_GAP
    }
    if (top + th > vh - VIEWPORT_PAD) {
        top = Math.max(VIEWPORT_PAD, vh - th - VIEWPORT_PAD)
    }

    return { top, left, width }
}

export function ViewportAnchoredTooltip({
    anchorRef,
    children,
    className = "",
    id,
}: {
    anchorRef: RefObject<HTMLElement | null>
    children: ReactNode
    className?: string
    id?: string
}) {
    const tipRef = useRef<HTMLSpanElement>(null)
    const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null)
    const [mounted, setMounted] = useState(false)

    useLayoutEffect(() => {
        setMounted(true)
    }, [])

    useLayoutEffect(() => {
        if (!mounted) return
        const update = () => {
            const anchor = anchorRef.current
            const tip = tipRef.current
            if (!anchor || !tip) return
            setPos(clampTooltipPosition(anchor.getBoundingClientRect(), tip))
        }
        update()
        window.addEventListener("resize", update)
        window.addEventListener("scroll", update, true)
        return () => {
            window.removeEventListener("resize", update)
            window.removeEventListener("scroll", update, true)
        }
    }, [anchorRef, children, mounted])

    if (!mounted) return null

    return createPortal(
        <span
            ref={tipRef}
            id={id}
            role="tooltip"
            className={className}
            style={{
                position: "fixed",
                top: pos?.top ?? 0,
                left: pos?.left ?? 0,
                width: pos?.width,
                zIndex: 400,
                pointerEvents: "none",
                visibility: pos ? "visible" : "hidden",
            }}
        >
            {children}
        </span>,
        document.body
    )
}

export function isCoarsePointer(): boolean {
    return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches
}

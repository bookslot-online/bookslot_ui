"use client"

import { Info } from "lucide-react"
import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import { ViewportAnchoredTooltip, isCoarsePointer } from "@/components/ui/ViewportAnchoredTooltip"

const TOOLTIP_CLASS =
    "rounded-xl border border-red-300/60 bg-white px-3 py-2.5 text-xs font-normal leading-snug text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.12)] ring-1 ring-red-300/30 dark:border-red-400/35 dark:bg-black dark:text-zinc-100 dark:shadow-[0_8px_30px_rgba(0,0,0,0.45)] dark:ring-red-400/20"

export function InfoTooltip({
    text,
    children,
    className = "",
    inline = false,
    show = true,
}: {
    text: string
    children?: ReactNode
    className?: string
    inline?: boolean
    show?: boolean
}) {
    const tooltipId = useId()
    const anchorRef = useRef<HTMLSpanElement>(null)
    const [open, setOpen] = useState(false)
    const wrapsChildren = children != null
    const wrapperBase = inline ? "inline-flex max-w-full" : wrapsChildren ? "block w-full" : "inline-flex"
    const visible = open && show && Boolean(text)

    useEffect(() => {
        if (!visible) return
        const onPointerDown = (event: PointerEvent) => {
            const anchor = anchorRef.current
            if (anchor && event.target instanceof Node && anchor.contains(event.target)) return
            setOpen(false)
        }
        document.addEventListener("pointerdown", onPointerDown)
        return () => document.removeEventListener("pointerdown", onPointerDown)
    }, [visible])

    return (
        <span
            ref={anchorRef}
            className={`relative ${wrapperBase} ${className}`}
            onMouseEnter={() => {
                if (show && !isCoarsePointer()) setOpen(true)
            }}
            onMouseLeave={() => {
                if (!isCoarsePointer()) setOpen(false)
            }}
            onFocus={() => {
                if (show && !isCoarsePointer()) setOpen(true)
            }}
            onBlur={() => {
                if (!isCoarsePointer()) setOpen(false)
            }}
            onClick={() => {
                if (!show) return
                if (isCoarsePointer() || wrapsChildren) setOpen(prev => !prev)
            }}
        >
            {wrapsChildren ? (
                children
            ) : (
                <button
                    type="button"
                    className="grid h-5 w-5 place-items-center rounded-full text-zinc-500 transition hover:bg-black/5 hover:text-zinc-800 dark:text-sushiboss-ash dark:hover:bg-white/10 dark:hover:text-sushiboss-dust"
                    aria-label={text}
                    aria-describedby={visible ? tooltipId : undefined}
                >
                    <Info className="h-3.5 w-3.5" />
                </button>
            )}
            {visible ? (
                <ViewportAnchoredTooltip anchorRef={anchorRef} id={tooltipId} className={TOOLTIP_CLASS}>
                    {text}
                </ViewportAnchoredTooltip>
            ) : null}
        </span>
    )
}

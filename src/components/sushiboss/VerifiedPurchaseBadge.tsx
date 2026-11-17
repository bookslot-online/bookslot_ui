"use client"

import { BadgeCheck } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { ViewportAnchoredTooltip, isCoarsePointer } from "@/components/ui/ViewportAnchoredTooltip"

export function VerifiedPurchaseBadge({ tooltip }: { tooltip: string }) {
    const anchorRef = useRef<HTMLSpanElement>(null)
    const [open, setOpen] = useState(false)

    useEffect(() => {
        if (!open) return
        const onPointerDown = (event: PointerEvent) => {
            const anchor = anchorRef.current
            if (anchor && event.target instanceof Node && anchor.contains(event.target)) return
            setOpen(false)
        }
        document.addEventListener("pointerdown", onPointerDown)
        return () => document.removeEventListener("pointerdown", onPointerDown)
    }, [open])

    return (
        <span
            ref={anchorRef}
            className="relative inline-flex shrink-0"
            onMouseEnter={() => {
                if (!isCoarsePointer()) setOpen(true)
            }}
            onMouseLeave={() => {
                if (!isCoarsePointer()) setOpen(false)
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => {
                if (!isCoarsePointer()) setOpen(false)
            }}
            onClick={() => {
                if (isCoarsePointer()) setOpen(prev => !prev)
            }}
        >
            <span
                className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/30 dark:text-emerald-300"
                aria-label={tooltip}
            >
                <BadgeCheck size={11} strokeWidth={2.25} aria-hidden />
            </span>
            {open ? (
                <ViewportAnchoredTooltip
                    anchorRef={anchorRef}
                    className="rounded-xl border border-black/10 bg-white px-3 py-2 text-[11px] leading-snug text-zinc-700 shadow-lg dark:border-sushiboss-ash/20 dark:bg-[#121b16] dark:text-sushiboss-ash"
                >
                    {tooltip}
                </ViewportAnchoredTooltip>
            ) : null}
        </span>
    )
}

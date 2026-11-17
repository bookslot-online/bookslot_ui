"use client"

import { useEffect, useRef, useState } from "react"
import { Info } from "lucide-react"
import { ViewportAnchoredTooltip, isCoarsePointer } from "@/components/ui/ViewportAnchoredTooltip"

interface FeatureTooltipProps {
    text: string
    tooltip: string
}

export function FeatureTooltip({ text, tooltip }: FeatureTooltipProps) {
    const anchorRef = useRef<HTMLDivElement>(null)
    const [isOpen, setIsOpen] = useState(false)

    useEffect(() => {
        if (!isOpen) return
        const onPointerDown = (event: PointerEvent) => {
            const anchor = anchorRef.current
            if (anchor && event.target instanceof Node && anchor.contains(event.target)) return
            setIsOpen(false)
        }
        document.addEventListener("pointerdown", onPointerDown)
        return () => document.removeEventListener("pointerdown", onPointerDown)
    }, [isOpen])

    return (
        <div className="inline-flex max-w-full items-center gap-1">
            <span>{text}</span>
            <div
                ref={anchorRef}
                className="relative inline-flex"
                onMouseEnter={() => {
                    if (!isCoarsePointer()) setIsOpen(true)
                }}
                onMouseLeave={() => {
                    if (!isCoarsePointer()) setIsOpen(false)
                }}
                onClick={() => {
                    if (isCoarsePointer()) setIsOpen(prev => !prev)
                }}
            >
                <Info
                    size={14}
                    className="cursor-help text-zinc-400 transition-colors hover:text-zinc-600 dark:text-zinc-500 dark:hover:text-zinc-400"
                />
                {isOpen ? (
                    <ViewportAnchoredTooltip
                        anchorRef={anchorRef}
                        className="rounded-lg border border-zinc-200 bg-white p-2 text-xs text-zinc-700 shadow-lg dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    >
                        {tooltip}
                    </ViewportAnchoredTooltip>
                ) : null}
            </div>
        </div>
    )
}

/* eslint-disable @next/next/no-img-element */
"use client"

import { CSSProperties, useEffect, useMemo, useState } from "react"
import { assignDropImages, spreadDropPositions, staggerDropDelay } from "@/lib/sushiboss/fallingDropLayout"

export type FallingMemesProps = {
    images: string[]
    count?: number
    minSpeed?: number
    maxSpeed?: number
    minSize?: number
    maxSize?: number
}

type Drop = { id: number; src: string; left: number; size: number; dur: number; delay: number; rot: number }
type CSSVars = CSSProperties & { ["--rot"]?: string }

export default function FallingMemes(props: FallingMemesProps) {
    const { images } = props
    const count = props.count ?? 20
    const minSpeed = props.minSpeed ?? 40
    const maxSpeed = props.maxSpeed ?? 80
    const minSize = props.minSize ?? 96
    const maxSize = props.maxSize ?? 180

    const [mounted, setMounted] = useState(false)
    const [isMobile, setIsMobile] = useState(false)

    useEffect(() => setMounted(true), [])

    useEffect(() => {
        const mq = window.matchMedia("(max-width: 768px)")
        const sync = () => setIsMobile(mq.matches)
        sync()
        mq.addEventListener("change", sync)
        return () => mq.removeEventListener("change", sync)
    }, [])

    const effectiveCount = isMobile ? Math.min(14, count) : count
    const effectiveMinSize = isMobile ? Math.min(30, minSize) : minSize
    const effectiveMaxSize = isMobile ? Math.min(72, maxSize) : maxSize

    const drops = useMemo<Drop[]>(() => {
        if (!mounted || !images || images.length === 0) return []

        const n = Math.max(1, Math.floor(effectiveCount))
        const minS = Math.max(4, minSpeed)
        const maxS = Math.max(minS + 4, maxSpeed)
        const minSz = Math.max(isMobile ? 28 : 36, Math.floor(effectiveMinSize))
        const maxSz = Math.max(minSz + 10, Math.floor(effectiveMaxSize))
        const rand = (a: number, b: number) => a + Math.random() * (b - a)

        const leftPositions = spreadDropPositions(n)
        const iconSources = assignDropImages(leftPositions, images)

        return leftPositions.map((left, i) => ({
            id: i,
            src: iconSources[i]!,
            left,
            size: rand(minSz, maxSz),
            dur: rand(minS, maxS),
            delay: staggerDropDelay(i, n, maxS),
            rot: rand(-12, 12),
        }))
    }, [mounted, images, effectiveCount, minSpeed, maxSpeed, effectiveMinSize, effectiveMaxSize, isMobile])

    if (!mounted) {
        return null
    }

    return (
        <div className="memes-layer">
            {drops.map((d) => {
                const style: CSSVars = {
                    left: `${d.left}%`,
                    width: d.size,
                    height: "auto",
                    animationDuration: `${d.dur}s`,
                    animationDelay: `${d.delay}s`,
                    ["--rot"]: `${d.rot}deg`,
                }
                return <img key={d.id} src={d.src} alt="" loading="lazy" decoding="async" className="meme-drop" style={style} />
            })}
        </div>
    )
}
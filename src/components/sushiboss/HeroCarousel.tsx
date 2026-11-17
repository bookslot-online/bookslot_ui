"use client"

import { useCallback, useContext, useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import clsx from "clsx"
import { getLocale } from "@/lib/i18n"
import type { Locale } from "@/lib/i18n/types"
import { I18nContext, useTranslation } from "@/lib/i18n/useTranslation"
import { useShopCity } from "@/lib/sushiboss/useShopCity"
import { getHeroSlides } from "@/lib/sushiboss/media"

const INTERVAL_MS = 6500
const SWIPE_THRESHOLD_PX = 48

export function HeroCarousel() {
    const t = useTranslation()
    const { initialLocale } = useContext(I18nContext)
    const { cityId } = useShopCity()
    const [locale, setLocale] = useState<Locale>(initialLocale ?? "en")
    const [i, setI] = useState(0)
    const [paused, setPaused] = useState(false)
    const [pageHidden, setPageHidden] = useState(false)
    const slides = getHeroSlides(cityId, locale)
    const touchStartX = useRef<number | null>(null)

    const next = useCallback(() => setI(v => (v + 1) % slides.length), [slides.length])
    const prev = useCallback(() => setI(v => (v - 1 + slides.length) % slides.length), [slides.length])

    useEffect(() => {
        const sync = (e?: Event) => {
            const detail = e ? (e as CustomEvent<{ locale?: Locale }>).detail : undefined
            setLocale(detail?.locale ?? getLocale())
        }
        sync()
        window.addEventListener("locale:changed", sync)
        return () => window.removeEventListener("locale:changed", sync)
    }, [])

    useEffect(() => {
        setI(0)
    }, [cityId, locale])

    useEffect(() => {
        setI(v => (slides.length > 0 ? v % slides.length : 0))
    }, [slides.length])

    useEffect(() => {
        const onVisibility = () => setPageHidden(document.hidden)
        onVisibility()
        document.addEventListener("visibilitychange", onVisibility)
        return () => document.removeEventListener("visibilitychange", onVisibility)
    }, [])

    useEffect(() => {
        if (paused || pageHidden || slides.length < 2) return
        const id = window.setInterval(next, INTERVAL_MS)
        return () => window.clearInterval(id)
    }, [paused, pageHidden, next, slides.length])

    // Preload next slide so auto-advance does not decode on the main thread mid-animation.
    useEffect(() => {
        if (slides.length < 2) return
        const nextSlide = slides[(i + 1) % slides.length]
        if (!nextSlide) return
        const img = new Image()
        img.src = nextSlide.src
    }, [i, slides])

    const slide = slides[i]
    if (!slide) return null

    return (
        <div
            className="group/carousel relative w-full overflow-hidden rounded-2xl border border-black/10 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.35)] dark:border-sushiboss-ash/15 dark:shadow-[0_24px_60px_-28px_rgba(0,0,0,0.65)]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onTouchStart={() => setPaused(true)}
            onTouchEnd={() => {
                window.setTimeout(() => setPaused(false), 2200)
            }}
        >
            <div
                className="leading-[0]"
                onTouchStart={e => {
                    touchStartX.current = e.targetTouches[0]?.clientX ?? null
                }}
                onTouchEnd={e => {
                    const start = touchStartX.current
                    touchStartX.current = null
                    if (start == null) return
                    const end = e.changedTouches[0]?.clientX
                    if (end == null) return
                    const dx = end - start
                    if (dx > SWIPE_THRESHOLD_PX) prev()
                    else if (dx < -SWIPE_THRESHOLD_PX) next()
                }}
            >
                {/* Native img: full banner at natural aspect ratio, no Next.js wrapper gaps. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    key={slide.src}
                    src={slide.src}
                    alt={slide.alt}
                    width={slide.width}
                    height={slide.height}
                    decoding="async"
                    fetchPriority={i === 0 ? "high" : "low"}
                    loading={i === 0 ? "eager" : "lazy"}
                    className="block h-auto w-full"
                />
            </div>

            <button
                type="button"
                onClick={prev}
                className="touch-manipulation absolute left-3 top-1/2 z-[2] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/55 text-sushiboss-dust transition hover:bg-black/65 active:scale-95 max-md:backdrop-blur-none md:backdrop-blur-md"
                aria-label={t.common.back}
            >
                <ChevronLeft size={22} strokeWidth={2} />
            </button>
            <button
                type="button"
                onClick={next}
                className="touch-manipulation absolute right-3 top-1/2 z-[2] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/55 text-sushiboss-dust transition hover:bg-black/65 active:scale-95 max-md:backdrop-blur-none md:backdrop-blur-md"
                aria-label={t.common.next}
            >
                <ChevronRight size={22} strokeWidth={2} />
            </button>

            <div className="absolute bottom-3 left-0 right-0 z-[2] flex justify-center gap-2 sm:bottom-4">
                {slides.map((_, j) => (
                    <button
                        key={j}
                        type="button"
                        onClick={() => setI(j)}
                        className="touch-manipulation flex min-h-11 min-w-11 items-center justify-center md:min-h-0 md:min-w-0"
                        aria-label={`${t.common.next} ${j + 1}`}
                    >
                        <span
                            className={clsx(
                                "block h-1.5 rounded-full transition-all",
                                j === i ? "w-8 bg-sushiboss-dust" : "w-1.5 bg-sushiboss-ash/40"
                            )}
                        />
                    </button>
                ))}
            </div>
        </div>
    )
}

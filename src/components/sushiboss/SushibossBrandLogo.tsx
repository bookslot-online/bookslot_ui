"use client"

import Image from "next/image"
import clsx from "clsx"

export const SUSHIBOSS_LOGO_LIGHT = "/images/brand/logo_light.png"
export const SUSHIBOSS_LOGO_DARK = "/images/brand/logo_dark.png"
export const SUSHIBOSS_FAVICON = "/images/brand/favicon.png"

/** Wide wordmark aspect (source PNGs ≈ 1100×320). */
const LOGO_ASPECT = "1100 / 320"

/**
 * Header mark: nearly fills the fixed navbar row without growing --app-header-height.
 * Width follows aspect-ratio from height.
 */
export const SUSHIBOSS_HEADER_LOGO_CLASS =
    "h-[calc(var(--app-header-height)-0.75rem)] max-h-full"

type SushibossBrandLogoProps = {
    /** Size the outer box (height and/or width). Defaults suit footer / auth. */
    className?: string
    priority?: boolean
    alt?: string
}

/** Theme-aware horizontal SUSHIBOSS wordmark + panda (light / dark PNG pair). */
export function SushibossBrandLogo({
    className = "h-12 sm:h-14",
    priority = false,
    alt = "Sushiboss",
}: SushibossBrandLogoProps) {
    return (
        <span
            className={clsx("relative block shrink-0 overflow-hidden", className)}
            style={{ aspectRatio: LOGO_ASPECT }}
        >
            <Image
                src={SUSHIBOSS_LOGO_LIGHT}
                alt={alt}
                fill
                sizes="220px"
                priority={priority}
                className="object-contain object-left dark:hidden"
            />
            <Image
                src={SUSHIBOSS_LOGO_DARK}
                alt=""
                aria-hidden
                fill
                sizes="220px"
                priority={priority}
                className="hidden object-contain object-left dark:block"
            />
        </span>
    )
}

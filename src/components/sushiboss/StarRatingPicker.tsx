"use client"

import { useState } from "react"
import clsx from "clsx"

const STAR_COUNT = 5

export function StarRatingPicker({
    value,
    onChange,
    className,
    groupAriaLabel,
    starAriaLabel,
}: {
    value: number
    onChange: (rating: number) => void
    className?: string
    groupAriaLabel?: string
    starAriaLabel?: (starValue: number) => string
}) {
    const [hoverRating, setHoverRating] = useState<number | null>(null)
    const displayRating = hoverRating ?? value

    return (
        <div
            className={clsx("inline-flex items-center gap-0.5", className)}
            onMouseLeave={() => setHoverRating(null)}
            role="group"
            aria-label={groupAriaLabel ?? `Rating: ${value} of ${STAR_COUNT}`}
        >
            {Array.from({ length: STAR_COUNT }, (_, index) => {
                const starValue = index + 1
                const filled = starValue <= displayRating
                return (
                    <button
                        key={starValue}
                        type="button"
                        onMouseEnter={() => setHoverRating(starValue)}
                        onClick={() => onChange(starValue)}
                        className={clsx(
                            "text-lg leading-none transition-colors",
                            filled
                                ? "text-amber-500"
                                : "text-zinc-300 dark:text-zinc-600"
                        )}
                        aria-label={starAriaLabel?.(starValue) ?? `${starValue} stars`}
                    >
                        ★
                    </button>
                )
            })}
        </div>
    )
}

import type { SVGProps } from "react"

type IconProps = SVGProps<SVGSVGElement> & { className?: string }

/** Prague «rolly za 99 Kč» — compact price tag in the category rail. */
export function IconRolls99(p: IconProps) {
    const { className, ...rest } = p
    return (
        <svg viewBox="0 0 24 24" aria-hidden className={className ?? "h-[22px] w-[22px]"} {...rest}>
            <rect
                x="4"
                y="6"
                width="16"
                height="12"
                rx="2.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.35}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            <text
                x="12"
                y="14.5"
                textAnchor="middle"
                fontSize="7.5"
                fontWeight="700"
                fill="currentColor"
                stroke="none"
            >
                99
            </text>
        </svg>
    )
}

import type { SVGProps } from "react"

type IconProps = SVGProps<SVGSVGElement> & { className?: string }

function strokeProps(p: IconProps) {
    const { className, ...rest } = p
    return { className: className ?? "h-[22px] w-[22px]", fill: "none" as const, stroke: "currentColor", strokeWidth: 1.35, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, ...rest }
}

export function IconSets(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            <rect x="3.5" y="4" width="7" height="7" rx="1.2" />
            <rect x="13.5" y="4" width="7" height="7" rx="1.2" />
            <rect x="3.5" y="13" width="7" height="7" rx="1.2" />
            <rect x="13.5" y="13" width="7" height="7" rx="1.2" />
        </svg>
    )
}

export function IconFishDog(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            <path d="M5 12h11a3 3 0 0 1 3 3v1.5H8a3 3 0 0 1-3-3V12z" />
            <path d="M8 9.5h9a2 2 0 0 1 2 2V12" />
            <path d="M6 8l-2.5 2 2.5 2" />
        </svg>
    )
}

export { IconPickupPromo } from "@/components/sushiboss/icons/IconPickupPromo"
export { IconRolls99 } from "@/components/sushiboss/icons/IconRolls99"

export function IconRolls(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            <ellipse cx="12" cy="8" rx="6" ry="3" />
            <path d="M6 8v5c0 1.7 2.7 3 6 3s6-1.3 6-3V8" />
            <path d="M9 11.5h6" opacity="0.6" />
            {/* Sesame seeds on top */}
            <circle cx="10" cy="8" r="0.5" fill="currentColor" stroke="none" />
            <circle cx="12" cy="7.3" r="0.5" fill="currentColor" stroke="none" />
            <circle cx="14" cy="8" r="0.5" fill="currentColor" stroke="none" />
        </svg>
    )
}

export function IconSushi(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            {/* Rice base - flat bottom, rounded top corners */}
            <path d="M5 16v-3a1.5 1.5 0 0 1 1.5-1.5h11a1.5 1.5 0 0 1 1.5 1.5v3z" />
            {/* Shrimp topping - arched, slightly wider than rice */}
            <path d="M4 12c0-2.8 3.6-4.5 8-4.5s8 1.7 8 4.5" />
            {/* Shrimp segments */}
            <path d="M8.5 9.4v1.8" opacity={0.55} />
            <path d="M12 9v2" opacity={0.55} />
            <path d="M15.5 9.4v1.8" opacity={0.55} />
            {/* Nori strip - centered, full length top to bottom */}
            <path d="M12 7.5V16" strokeWidth={1.8} />
            {/* Sesame seeds on shrimp */}
            <circle cx="9.5" cy="10.3" r="0.4" fill="currentColor" stroke="none" />
            <circle cx="14.5" cy="10.3" r="0.4" fill="currentColor" stroke="none" />
        </svg>
    )
}

export function IconBurger(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            <path d="M5 10h14a2 2 0 0 1 2 2v.5H3V12a2 2 0 0 1 2-2z" />
            <path d="M4 14.5h16" />
            <path d="M6 17.5h12" />
            <path d="M8 7.5h8l-1-2H9l-1 2z" />
        </svg>
    )
}

export function IconDrink(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            <path d="M8 4h8l-1 14H9L8 4z" />
            <path d="M7.5 8h9" opacity="0.5" />
            <path d="M10 4V3h4v1" />
        </svg>
    )
}

export function IconExtras(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            <circle cx="12" cy="12" r="7" />
            <path d="M12 8v8M8 12h8" />
        </svg>
    )
}

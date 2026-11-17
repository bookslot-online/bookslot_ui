import type { SVGProps } from "react"

type IconProps = SVGProps<SVGSVGElement> & { className?: string }

function strokeProps(p: IconProps) {
    const { className, ...rest } = p
    return {
        className: className ?? "h-[22px] w-[22px]",
        fill: "none" as const,
        stroke: "currentColor",
        strokeWidth: 1.35,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
        ...rest,
    }
}

/** «Забери сам зі знижкою» — simple takeout bag (category rail stroke set). */
export function IconPickupPromo(p: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden {...strokeProps(p)}>
            <path d="M9 9V7.75a3 3 0 0 1 6 0V9" />
            <path d="M7.5 9.25h9a1 1 0 0 1 1 1v7.75a2 2 0 0 1-2 2H8.5a2 2 0 0 1-2-2v-7.75a1 1 0 0 1 1-1z" />
            <path d="M9.75 13.25h4.5" opacity={0.5} />
        </svg>
    )
}

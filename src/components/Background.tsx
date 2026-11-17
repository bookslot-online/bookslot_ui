import FallingMemes from "./FallingMemes"
import { getFallingIconPaths } from "@/lib/sushiboss/fallingIcons"

export function Background() {
    const fallingIcons = getFallingIconPaths()

    return (
        <>
            <div className="bg-base" suppressHydrationWarning />
            {/* Static cloud PNGs (see globals .sushiboss-ornament-bg) */}
            <div className="sushiboss-ornament-bg" suppressHydrationWarning aria-hidden />
            <div className="sushiboss-cloud-drift-bg sushiboss-cloud-drift-slow" suppressHydrationWarning aria-hidden />
            <div className="sushiboss-cloud-drift-bg sushiboss-cloud-drift-mid" suppressHydrationWarning aria-hidden />
            <div className="sushiboss-cloud-drift-bg sushiboss-cloud-drift-fast" suppressHydrationWarning aria-hidden />
            {/* Mobile: lightweight transform-based cloud drift (see globals .sushiboss-mobile-cloud-drift) */}
            <div className="sushiboss-mobile-cloud-drift" suppressHydrationWarning aria-hidden>
                {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="sushiboss-mobile-cloud-drift__cloud" />
                ))}
            </div>
            {fallingIcons.length > 0 ? (
                <FallingMemes images={fallingIcons} count={22} minSpeed={46} maxSpeed={86} minSize={34} maxSize={86} />
            ) : null}
            <div className="bg-scrim" suppressHydrationWarning />
        </>
    )
}

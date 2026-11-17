"use client"

/**
 * Global luxury backdrop: seigaiha + subtle mesh + organic drift.
 * Lives in root layout so all routes share the same background (no visible seams).
 * Respects prefers-reduced-motion.
 */
export function LuxuryBackdrop() {
    return (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
            <div className="luxury-seigaiha absolute inset-0" />
            <div className="luxury-organic-mesh absolute inset-0" />
            <div className="luxury-veil absolute inset-0" />
            <div className="luxury-drifts absolute inset-0" />
        </div>
    )
}

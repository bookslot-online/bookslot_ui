"use client"

import { SetProductContent } from "@/components/sushiboss/SetProductContent"
import { parseDescriptionSides } from "@/lib/sushiboss/productSetContent"
import type { CountWordForms } from "@/lib/i18n/types"

const bodyClass =
    "whitespace-pre-line rounded-xl border border-black/10 bg-zinc-100/70 p-3 text-sm text-zinc-700 dark:border-sushiboss-ash/15 dark:bg-[#121b16] dark:text-sushiboss-ash"

export function ProductDescriptionCopy({
    text,
    locale,
    setIncludedLabels,
    unboxed,
}: {
    text: string
    locale: string
    setIncludedLabels: {
        sides: string
        rolls: string
        soy: string
        ginger: string
        wasabi: string
        giftPrefix: string
        pcs: CountWordForms
    }
    /** Dialog uses a looser body style without the bordered panel. */
    unboxed?: boolean
}) {
    const { body, sides } = parseDescriptionSides(text)
    if (!body && !sides) return null
    return (
        <div className="space-y-3">
            {body ? (
                <p className={unboxed ? "whitespace-pre-line text-sm leading-relaxed text-zinc-600 dark:text-sushiboss-ash" : bodyClass}>
                    {body}
                </p>
            ) : null}
            {sides ? (
                <SetProductContent
                    content={{ items: [], sides }}
                    setIncludedLabels={setIncludedLabels}
                    locale={locale}
                />
            ) : null}
        </div>
    )
}

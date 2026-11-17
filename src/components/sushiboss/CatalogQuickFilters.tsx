"use client"

import type { ShopCatalogFilterId } from "@/lib/sushiboss/shopCatalogFilters"

export function CatalogQuickFilters({
    filters,
    active,
    allLabel,
    labels,
    onChange,
}: {
    filters: ShopCatalogFilterId[]
    active: ShopCatalogFilterId | null
    allLabel: string
    labels: Record<ShopCatalogFilterId, string>
    onChange: (filter: ShopCatalogFilterId | null) => void
}) {
    if (filters.length === 0) {
        return null
    }

    return (
        <div
            className="flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label={allLabel}
        >
            <FilterChip active={active == null} label={allLabel} onClick={() => onChange(null)} />
            {filters.map(id => (
                <FilterChip
                    key={id}
                    active={active === id}
                    label={labels[id]}
                    onClick={() => onChange(active === id ? null : id)}
                />
            ))}
        </div>
    )
}

function FilterChip({
    label,
    active,
    onClick,
}: {
    label: string
    active: boolean
    onClick: () => void
}) {
    return (
        <button
            type="button"
            role="tab"
            aria-selected={active}
            onClick={onClick}
            className={[
                "shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
                active
                    ? "border-sushiboss-brown bg-sushiboss-brown text-white shadow-sm dark:border-red-300/80 dark:bg-red-300/20 dark:text-sushiboss-dust"
                    : "border-black/12 bg-white/80 text-zinc-700 hover:border-sushiboss-brown/40 dark:border-sushiboss-ash/25 dark:bg-black/30 dark:text-sushiboss-ash dark:hover:border-sushiboss-brown/35",
            ].join(" ")}
        >
            {label}
        </button>
    )
}

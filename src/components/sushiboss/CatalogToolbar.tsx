"use client"

import { CatalogQuickFilters } from "@/components/sushiboss/CatalogQuickFilters"
import { CatalogSortSelect } from "@/components/sushiboss/CatalogSortSelect"
import type { ShopCatalogFilterId } from "@/lib/sushiboss/shopCatalogFilters"
import type { ShopCatalogSortId } from "@/lib/sushiboss/shopCatalogSort"
import { CATALOG_SORT_OPTIONS } from "@/lib/sushiboss/shopCatalogSort"
import type { ShopQuickFilterLabels } from "@/lib/i18n/types"

type CatalogSortLabels = {
    label: string
    featured: string
    priceAsc: string
    priceDesc: string
    ratingDesc: string
}

const SORT_LABEL_KEY: Record<ShopCatalogSortId, keyof CatalogSortLabels> = {
    featured: "featured",
    price_asc: "priceAsc",
    price_desc: "priceDesc",
    rating_desc: "ratingDesc",
}

export function CatalogToolbar({
    searchQuery,
    onSearchQueryChange,
    searchPlaceholder,
    searchAriaLabel,
    sort,
    onSortChange,
    sortLabels,
    quickFilters,
    activeFilter,
    quickFilterLabels,
    quickFiltersAllLabel,
    onFilterChange,
}: {
    searchQuery: string
    onSearchQueryChange: (value: string) => void
    searchPlaceholder: string
    searchAriaLabel: string
    sort: ShopCatalogSortId
    onSortChange: (value: ShopCatalogSortId) => void
    sortLabels: CatalogSortLabels
    quickFilters: ShopCatalogFilterId[]
    activeFilter: ShopCatalogFilterId | null
    quickFilterLabels: ShopQuickFilterLabels
    quickFiltersAllLabel: string
    onFilterChange: (filter: ShopCatalogFilterId | null) => void
}) {
    return (
        <div className="space-y-3">
            <label className="relative block min-w-0">
                <span className="sr-only">{searchAriaLabel}</span>
                <span
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-sushiboss-ash/70"
                    aria-hidden
                >
                    <SearchIcon />
                </span>
                <input
                    type="search"
                    value={searchQuery}
                    onChange={e => onSearchQueryChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full rounded-xl border border-black/12 bg-white/90 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-sushiboss-brown/50 focus:ring-2 focus:ring-sushiboss-brown/15 dark:border-sushiboss-ash/25 dark:bg-black/30 dark:text-sushiboss-dust dark:placeholder:text-sushiboss-ash/60 dark:focus:border-sushiboss-brown/40"
                />
            </label>

            <div className="flex min-w-0 items-center gap-3">
                <CatalogSortSelect
                    ariaLabel={sortLabels.label}
                    value={sort}
                    onChange={onSortChange}
                    options={CATALOG_SORT_OPTIONS.map(id => ({
                        id,
                        label: sortLabels[SORT_LABEL_KEY[id]],
                    }))}
                />

                {quickFilters.length > 0 ? (
                    <>
                        <div
                            className="h-6 w-px shrink-0 bg-black/15 dark:bg-sushiboss-ash/35"
                            role="separator"
                            aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                            <CatalogQuickFilters
                                filters={quickFilters}
                                active={activeFilter}
                                allLabel={quickFiltersAllLabel}
                                labels={quickFilterLabels}
                                onChange={onFilterChange}
                            />
                        </div>
                    </>
                ) : null}
            </div>
        </div>
    )
}

function SearchIcon() {
    return (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
        </svg>
    )
}


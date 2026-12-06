"use client";

import { Search } from "lucide-react";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { scrollBookingFieldIntoView } from "@/components/salon/booking/useBookingDialogViewport";

export function ServiceCatalogFilter({
  query,
  onQueryChange,
  group,
  onGroupChange,
  categories,
  copy,
  compact = false,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  group: string;
  onGroupChange: (value: string) => void;
  categories: string[];
  copy: UiCopy;
  compact?: boolean;
}) {
  return (
    <div className={`salon-service-toolbar ${compact ? "salon-service-toolbar--sheet" : ""}`}>
      <label className="salon-service-search">
        <Search size={16} strokeWidth={1.75} aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onFocus={compact ? (event) => scrollBookingFieldIntoView(event.currentTarget) : undefined}
          placeholder={copy.servicesSearchPlaceholder}
          aria-label={copy.servicesSearchPlaceholder}
        />
      </label>
      {categories.length >= 2 ? (
        <div className="salon-service-chips" role="tablist" aria-label={copy.services}>
          <button
            type="button"
            role="tab"
            aria-selected={group === "all"}
            className={group === "all" ? "is-active" : ""}
            onClick={() => onGroupChange("all")}
          >
            {copy.servicesAll}
          </button>
          {categories.map((label) => {
            const key = label.toLocaleLowerCase();
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={group === key}
                className={group === key ? "is-active" : ""}
                onClick={() => onGroupChange(key)}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

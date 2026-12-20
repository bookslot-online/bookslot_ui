"use client";

import { useEffect, type ReactNode } from "react";
import { ChipScroll } from "@/components/ui/ChipScroll";
import {
  chipScrollLeftToCenter,
  type SiteProfileSectionId,
} from "@/lib/bookslot/siteProfileNav";

export type SiteProfileNavItem = {
  id: SiteProfileSectionId;
  label: string;
  icon: ReactNode;
};

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function SiteProfileSectionNav({
  items,
  activeId,
  ariaLabel,
  onSelect,
}: {
  items: readonly SiteProfileNavItem[];
  activeId: string;
  ariaLabel: string;
  onSelect: (id: SiteProfileSectionId) => void;
}) {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(".site-profile-section-nav");
    const chip = nav?.querySelector<HTMLElement>("[aria-current='true']");
    if (!nav || !chip) return;
    const navBox = nav.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    const offsetLeft = chipBox.left - navBox.left + nav.scrollLeft;
    const maxScroll = nav.scrollWidth - nav.clientWidth;
    nav.scrollTo({
      left: chipScrollLeftToCenter(offsetLeft, chipBox.width, nav.clientWidth, maxScroll),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [activeId]);

  return (
    <ChipScroll as="nav" aria-label={ariaLabel} className="site-profile-section-nav">
      {items.map((item) => {
        const selected = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={selected ? "true" : undefined}
            className={`site-profile-nav-chip ${selected ? "is-active" : ""}`}
            onClick={(event) => {
              event.preventDefault();
              onSelect(item.id);
              document.getElementById(item.id)?.scrollIntoView({
                behavior: prefersReducedMotion() ? "auto" : "smooth",
                block: "start",
              });
              window.history.replaceState(null, "", `#${item.id}`);
            }}
          >
            <span className="site-profile-nav-chip-icon" aria-hidden>
              {item.icon}
            </span>
            <span>{item.label}</span>
          </a>
        );
      })}
    </ChipScroll>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ADMIN_DESKTOP_NAV_MIN_PX,
  adminSidebarCollapsedClassName,
  adminSidebarExpanded,
  mobileNavOpenAfterPathnameChange,
  resetAdminChromeNavForViewport,
  toggleAdminChromeNav,
  type AdminChromeNavState,
} from "@/lib/admin/adminChromeNav";

const NAV_CLOSED: AdminChromeNavState = { mobileNavOpen: false, desktopCollapsed: false };

function subscribeDesktopAdminNav(onChange: () => void): () => void {
  const media = window.matchMedia(`(min-width: ${ADMIN_DESKTOP_NAV_MIN_PX}px)`);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function desktopAdminNavMatches(): boolean {
  return window.matchMedia(`(min-width: ${ADMIN_DESKTOP_NAV_MIN_PX}px)`).matches;
}

export function useAdminChromeNav() {
  const pathname = usePathname();
  const [nav, setNav] = useState<AdminChromeNavState>(NAV_CLOSED);
  const mobileNavPathRef = useRef(pathname);
  const desktop = useSyncExternalStore(subscribeDesktopAdminNav, desktopAdminNavMatches, () => false);
  const widthPx = desktop ? ADMIN_DESKTOP_NAV_MIN_PX : ADMIN_DESKTOP_NAV_MIN_PX - 1;
  const navExpanded = adminSidebarExpanded(nav, widthPx);

  useEffect(() => {
    const media = window.matchMedia(`(min-width: ${ADMIN_DESKTOP_NAV_MIN_PX}px)`);
    const onViewport = () => {
      const nextWidth = media.matches ? ADMIN_DESKTOP_NAV_MIN_PX : ADMIN_DESKTOP_NAV_MIN_PX - 1;
      setNav((current) => resetAdminChromeNavForViewport(current, nextWidth));
    };
    media.addEventListener("change", onViewport);
    return () => media.removeEventListener("change", onViewport);
  }, []);

  useEffect(() => {
    const from = mobileNavPathRef.current;
    mobileNavPathRef.current = pathname;
    if (!mobileNavOpenAfterPathnameChange(from, pathname)) {
      setNav((current) => ({ ...current, mobileNavOpen: false }));
    }
  }, [pathname]);

  const toggleNav = useCallback(() => {
    setNav((current) => toggleAdminChromeNav(current, window.innerWidth));
  }, []);

  const closeMobileNav = useCallback(() => {
    setNav((current) => ({ ...current, mobileNavOpen: false }));
  }, []);

  return {
    mobileNavOpen: nav.mobileNavOpen,
    navExpanded,
    toggleNav,
    closeMobileNav,
    sidebarCollapsedClassName: adminSidebarCollapsedClassName(nav.desktopCollapsed),
    chromeDataAttrs: {
      "data-mobile-nav": nav.mobileNavOpen ? "open" : "closed",
      "data-desktop-nav": nav.desktopCollapsed ? "collapsed" : "expanded",
    } as const,
  };
}

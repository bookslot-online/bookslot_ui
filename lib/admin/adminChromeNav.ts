/** Tailwind `md` breakpoint. Desktop keeps the sidebar mounted until the user collapses it. */
export const ADMIN_DESKTOP_NAV_MIN_PX = 768;

export const ADMIN_SIDEBAR_COLLAPSED_CLASS = "admin-sidebar--collapsed";

/** Inserted by Next.js after `redirect()`. Hidden Activity trees keep it in the document. */
export const NEXT_PAGE_REDIRECT_MARKER_ID = "__next-page-redirect";

export function isDesktopAdminNav(widthPx: number): boolean {
  return widthPx >= ADMIN_DESKTOP_NAV_MIN_PX;
}

export type AdminChromeNavState = {
  mobileNavOpen: boolean;
  desktopCollapsed: boolean;
};

export function toggleAdminChromeNav(
  state: AdminChromeNavState,
  widthPx: number,
): AdminChromeNavState {
  if (isDesktopAdminNav(widthPx)) {
    return { ...state, desktopCollapsed: !state.desktopCollapsed };
  }
  return { ...state, mobileNavOpen: !state.mobileNavOpen };
}

export function resetAdminChromeNavForViewport(
  state: AdminChromeNavState,
  widthPx: number,
): AdminChromeNavState {
  if (isDesktopAdminNav(widthPx)) {
    return { ...state, mobileNavOpen: false };
  }
  return { ...state, desktopCollapsed: false };
}

export function adminSidebarExpanded(state: AdminChromeNavState, widthPx: number): boolean {
  if (isDesktopAdminNav(widthPx)) return !state.desktopCollapsed;
  return state.mobileNavOpen;
}

export function adminSidebarCollapsedClassName(desktopCollapsed: boolean): string {
  return desktopCollapsed ? ADMIN_SIDEBAR_COLLAPSED_CLASS : "";
}

/**
 * Close the mobile drawer only after the destination route is committed.
 * Closing it in the same click as Next.js `<Link>` unmounts the link and cancels
 * client navigation (first tap does nothing; the app can also stick until reload).
 */
export function mobileNavOpenAfterPathnameChange(fromPath: string, toPath: string): boolean {
  return fromPath === toPath;
}

type RedirectMarkerNode = { remove(): void };

export type RedirectMarkerRoot = {
  querySelectorAll(selector: string): ArrayLike<RedirectMarkerNode>;
};

/**
 * Next.js treats any `#__next-page-redirect` as "do a full document navigation".
 * Cache Components keeps previous routes in hidden `<Activity>`, so a stale marker
 * from `redirect()` makes the next `<Link>` update the URL, freeze the current UI,
 * and no-op `location.assign` to the URL that already changed.
 */
export function clearStaleNextPageRedirectMarkers(root: RedirectMarkerRoot): number {
  const nodes = Array.from(root.querySelectorAll(`#${NEXT_PAGE_REDIRECT_MARKER_ID}`));
  for (const node of nodes) {
    node.remove();
  }
  return nodes.length;
}

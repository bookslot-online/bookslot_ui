/** Tailwind `md` — desktop chrome stays mounted; the drawer flag is mobile-only. */
export const ADMIN_DESKTOP_NAV_MIN_PX = 768;

/** Inserted by Next.js after `redirect()`. Hidden Activity trees keep it in the document. */
export const NEXT_PAGE_REDIRECT_MARKER_ID = "__next-page-redirect";

export function isDesktopAdminNav(widthPx: number): boolean {
  return widthPx >= ADMIN_DESKTOP_NAV_MIN_PX;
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

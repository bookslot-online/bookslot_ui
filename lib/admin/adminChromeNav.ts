/** Tailwind `md` — desktop chrome stays mounted; the drawer flag is mobile-only. */
export const ADMIN_DESKTOP_NAV_MIN_PX = 768;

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

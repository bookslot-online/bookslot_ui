import { describe, expect, it } from "vitest";
import {
  ADMIN_DESKTOP_NAV_MIN_PX,
  NEXT_PAGE_REDIRECT_MARKER_ID,
  clearStaleNextPageRedirectMarkers,
  isDesktopAdminNav,
  mobileNavOpenAfterPathnameChange,
} from "./adminChromeNav";

describe("isDesktopAdminNav", () => {
  it("treats the Tailwind md breakpoint as desktop", () => {
    expect(isDesktopAdminNav(ADMIN_DESKTOP_NAV_MIN_PX - 1)).toBe(false);
    expect(isDesktopAdminNav(ADMIN_DESKTOP_NAV_MIN_PX)).toBe(true);
  });
});

describe("mobileNavOpenAfterPathnameChange", () => {
  it("keeps the drawer open when the path did not change", () => {
    expect(mobileNavOpenAfterPathnameChange("/admin/calendar", "/admin/calendar")).toBe(true);
  });

  it("closes the drawer after a committed admin route change", () => {
    expect(mobileNavOpenAfterPathnameChange("/admin/calendar", "/admin/services")).toBe(false);
  });
});

describe("clearStaleNextPageRedirectMarkers", () => {
  it("removes every Next.js page-redirect marker from the tree", () => {
    const removed: string[] = [];
    const markers = [
      { remove: () => removed.push("hidden") },
      { remove: () => removed.push("visible") },
    ];
    const root = {
      querySelectorAll: (selector: string) => {
        expect(selector).toBe(`#${NEXT_PAGE_REDIRECT_MARKER_ID}`);
        return markers;
      },
    };

    expect(clearStaleNextPageRedirectMarkers(root)).toBe(2);
    expect(removed).toEqual(["hidden", "visible"]);
  });
});

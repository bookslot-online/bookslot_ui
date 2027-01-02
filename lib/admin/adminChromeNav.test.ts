import { describe, expect, it } from "vitest";
import {
  ADMIN_DESKTOP_NAV_MIN_PX,
  ADMIN_SIDEBAR_COLLAPSED_CLASS,
  NEXT_PAGE_REDIRECT_MARKER_ID,
  adminSidebarCollapsedClassName,
  adminSidebarExpanded,
  clearStaleNextPageRedirectMarkers,
  isDesktopAdminNav,
  mobileNavOpenAfterPathnameChange,
  resetAdminChromeNavForViewport,
  toggleAdminChromeNav,
} from "./adminChromeNav";

describe("isDesktopAdminNav", () => {
  it("treats the Tailwind md breakpoint as desktop", () => {
    expect(isDesktopAdminNav(ADMIN_DESKTOP_NAV_MIN_PX - 1)).toBe(false);
    expect(isDesktopAdminNav(ADMIN_DESKTOP_NAV_MIN_PX)).toBe(true);
  });
});

describe("toggleAdminChromeNav", () => {
  const closed = { mobileNavOpen: false, desktopCollapsed: false };

  it("collapses the mounted desktop sidebar", () => {
    expect(toggleAdminChromeNav(closed, ADMIN_DESKTOP_NAV_MIN_PX)).toEqual({
      mobileNavOpen: false,
      desktopCollapsed: true,
    });
  });

  it("opens the mobile drawer below the desktop breakpoint", () => {
    expect(toggleAdminChromeNav(closed, ADMIN_DESKTOP_NAV_MIN_PX - 1)).toEqual({
      mobileNavOpen: true,
      desktopCollapsed: false,
    });
  });
});

describe("resetAdminChromeNavForViewport", () => {
  it("closes the mobile drawer when crossing onto desktop", () => {
    expect(
      resetAdminChromeNavForViewport(
        { mobileNavOpen: true, desktopCollapsed: false },
        ADMIN_DESKTOP_NAV_MIN_PX,
      ),
    ).toEqual({ mobileNavOpen: false, desktopCollapsed: false });
  });

  it("clears a desktop collapse when crossing onto mobile", () => {
    expect(
      resetAdminChromeNavForViewport(
        { mobileNavOpen: false, desktopCollapsed: true },
        ADMIN_DESKTOP_NAV_MIN_PX - 1,
      ),
    ).toEqual({ mobileNavOpen: false, desktopCollapsed: false });
  });
});

describe("adminSidebarExpanded", () => {
  it("treats the desktop sidebar as open until it is collapsed", () => {
    expect(
      adminSidebarExpanded({ mobileNavOpen: false, desktopCollapsed: false }, ADMIN_DESKTOP_NAV_MIN_PX),
    ).toBe(true);
    expect(
      adminSidebarExpanded({ mobileNavOpen: false, desktopCollapsed: true }, ADMIN_DESKTOP_NAV_MIN_PX),
    ).toBe(false);
  });

  it("follows the mobile drawer flag below the desktop breakpoint", () => {
    expect(
      adminSidebarExpanded({ mobileNavOpen: false, desktopCollapsed: false }, ADMIN_DESKTOP_NAV_MIN_PX - 1),
    ).toBe(false);
    expect(
      adminSidebarExpanded({ mobileNavOpen: true, desktopCollapsed: false }, ADMIN_DESKTOP_NAV_MIN_PX - 1),
    ).toBe(true);
  });
});

describe("adminSidebarCollapsedClassName", () => {
  it("marks the aside so unlayered CSS can hide it on desktop", () => {
    expect(adminSidebarCollapsedClassName(true)).toBe(ADMIN_SIDEBAR_COLLAPSED_CLASS);
    expect(adminSidebarCollapsedClassName(false)).toBe("");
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

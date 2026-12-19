import { describe, expect, it } from "vitest";
import {
  ADMIN_DESKTOP_NAV_MIN_PX,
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

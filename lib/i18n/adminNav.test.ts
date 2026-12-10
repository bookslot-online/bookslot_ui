import { describe, expect, it } from "vitest";
import { ADMIN_NAV, adminNav } from "./adminNav";
import type { AppLocale } from "./locales";

const MVP_HREFS = [
  "/admin/calendar",
  "/admin/services",
  "/admin/opening-hours",
  "/admin/settings/site",
  "/admin/account",
  "/admin/billing",
  "/admin/clients",
] as const;

const HIDDEN_HREFS = [
  "/admin/cashier",
  "/admin/deposits",
  "/admin/group-events",
  "/admin/staff",
  "/admin/gallery",
  "/admin/security",
] as const;

describe("adminNav", () => {
  it("returns English labels for en", () => {
    const calendar = adminNav("en").find((item) => item.href === "/admin/calendar");
    expect(calendar?.label).toBe("Calendar");
    expect(calendar?.group).toBe("Bookings");
  });

  it("falls back unknown locales to English, never Czech or Ukrainian", () => {
    const unknown = adminNav("xx" as AppLocale);
    expect(unknown).toEqual(adminNav("en"));
    expect(unknown.find((item) => item.href === "/admin/calendar")?.label).toBe("Calendar");
    expect(unknown.find((item) => item.href === "/admin/calendar")?.label).not.toBe("Kalendář");
    expect(unknown.find((item) => item.href === "/admin/calendar")?.label).not.toBe("Календар");
  });

  it("uses Polish labels for pl", () => {
    expect(adminNav("pl").find((item) => item.href === "/admin/calendar")?.label).toBe("Kalendarz");
    expect(adminNav("pl")).not.toEqual(adminNav("uk"));
    expect(adminNav("pl")).not.toEqual(adminNav("cs"));
  });

  it("uses Russian labels for ru", () => {
    expect(adminNav("ru").find((item) => item.href === "/admin/calendar")?.label).toBe("Календарь");
    expect(adminNav("ru")).not.toEqual(adminNav("uk"));
  });

  it("does not silently fall de/fr back to Czech", () => {
    expect(adminNav("de").find((item) => item.href === "/admin/calendar")?.label).not.toBe("Kalendář");
    expect(adminNav("fr").find((item) => item.href === "/admin/calendar")?.label).not.toBe("Kalendář");
  });

  it("omits staff from every locale and ADMIN_NAV", () => {
    const locales = ["uk", "en", "cs", "ru", "de", "fr", "es", "pt-BR", "pl"] as const;
    for (const locale of locales) {
      expect(adminNav(locale).map((item) => item.href)).not.toContain("/admin/staff");
    }
    expect(ADMIN_NAV.map((item) => item.href)).not.toContain("/admin/staff");
  });

  it.each(["uk", "en"] as const)(
    "%s omits mock sections and includes calendar + services",
    (locale) => {
      const hrefs = adminNav(locale).map((item) => item.href);
      for (const hidden of HIDDEN_HREFS) {
        expect(hrefs).not.toContain(hidden);
      }
      expect(hrefs).toContain("/admin/calendar");
      expect(hrefs).toContain("/admin/services");
      expect(hrefs).not.toContain("/admin/gallery");
    },
  );

  it.each(["uk", "en", "cs", "ru", "de", "fr", "es", "pt-BR", "pl"] as const)(
    "%s exposes only MVP admin hrefs",
    (locale) => {
      const hrefs = adminNav(locale).map((item) => item.href);
      expect(hrefs).toEqual([...MVP_HREFS]);
    },
  );

  it("places studio profile immediately above Account", () => {
    const hrefs = adminNav("uk").map((item) => item.href);
    expect(hrefs.indexOf("/admin/settings/site")).toBe(hrefs.indexOf("/admin/account") - 1);
    expect(adminNav("uk").find((item) => item.href === "/admin/settings/site")?.label).toBe("Профіль студії");
    expect(adminNav("uk").find((item) => item.href === "/admin/settings/site")?.label).not.toMatch(/салон/i);
  });

  it("places Billing immediately after Account in the same group", () => {
    const items = adminNav("en");
    const hrefs = items.map((item) => item.href);
    expect(hrefs.indexOf("/admin/billing")).toBe(hrefs.indexOf("/admin/account") + 1);
    const account = items.find((item) => item.href === "/admin/account");
    const billing = items.find((item) => item.href === "/admin/billing");
    expect(billing?.group).toBe(account?.group);
    expect(billing?.label).toBe("Billing");
  });
});

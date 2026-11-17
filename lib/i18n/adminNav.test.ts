import { describe, expect, it } from "vitest";
import { adminNav } from "./adminNav";

const MVP_HREFS = [
  "/admin/calendar",
  "/admin/services",
  "/admin/gallery",
  "/admin/opening-hours",
  "/admin/settings/site",
  "/admin/clients",
  "/admin/staff",
  "/admin/settings/security",
] as const;

const HIDDEN_HREFS = ["/admin/cashier", "/admin/deposits", "/admin/group-events"] as const;

describe("adminNav", () => {
  it.each(["uk", "en"] as const)(
    "%s omits mock sections and includes calendar + services",
    (locale) => {
      const hrefs = adminNav(locale).map((item) => item.href);
      for (const hidden of HIDDEN_HREFS) {
        expect(hrefs).not.toContain(hidden);
      }
      expect(hrefs).toContain("/admin/calendar");
      expect(hrefs).toContain("/admin/services");
    },
  );

  it.each(["uk", "en", "cs", "ru", "de", "fr", "es", "pt-BR", "pl"] as const)(
    "%s exposes only MVP admin hrefs",
    (locale) => {
      const hrefs = adminNav(locale).map((item) => item.href);
      expect(hrefs).toEqual([...MVP_HREFS]);
    },
  );
});

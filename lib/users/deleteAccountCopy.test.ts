import { describe, expect, it } from "vitest";
import { bookslotTranslations } from "@/lib/i18n/bookslotTranslations";
import { APP_LOCALES } from "@/lib/i18n/locales";

describe("delete account copy", () => {
  it("uses the Delete my account action label in English", () => {
    expect(bookslotTranslations("en").account.deleteAccount).toBe("Delete my account");
  });

  it("explains the 30-day grace and cancel email", () => {
    const body = bookslotTranslations("en").account.deleteAccountBody;
    expect(body).toMatch(/30/);
    expect(body).toMatch(/email/i);
    expect(body).toMatch(/cancel/i);
    expect(body).toMatch(/all information/i);
    expect(body).toMatch(/permanently deleted/i);
  });

  it("has delete-account copy for every app locale", () => {
    for (const locale of APP_LOCALES) {
      const t = bookslotTranslations(locale).account;
      expect(t.deleteAccount.trim().length).toBeGreaterThan(4);
      expect(t.deleteAccountBody.trim().length).toBeGreaterThan(20);
      expect(t.deleteAccountFailed.trim().length).toBeGreaterThan(4);
    }
  });
});
